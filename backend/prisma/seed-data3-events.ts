import { PrismaClient, EventStatus, EventType, LocationType } from '@prisma/client';
import { readFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { v5 as uuidv5 } from 'uuid';

const prisma = new PrismaClient();

const NULL_SENTINEL = 'NULL';
const DATA3_NAMESPACE = '7c45b584-3a55-4b5a-a6cb-c386265f47ee';
const DEFAULT_START_TIME = new Date('1970-01-01T00:00:00.000Z');
const DEFAULT_DURATION_HOURS = 2;

type Data3Event = {
  id?: unknown;
  name?: unknown;
  url?: unknown;
  description?: unknown;
  localDate?: unknown;
  countryCode?: unknown;
  genre?: unknown;
  status?: unknown;
  STATUS?: unknown;
  imageUrl?: unknown;
  location?: unknown;
  locationType?: unknown;
  startTime?: unknown;
  endTime?: unknown;
  capacity?: unknown;
  remainingCapacity?: unknown;
  ramainingCapacity?: unknown;
};

type Data3Payload = {
  events?: unknown;
};

function toOptionalString(value: unknown): string {
  if (typeof value !== 'string') {
    return '';
  }

  return value.trim();
}

function toRequiredString(value: unknown): string {
  const normalized = toOptionalString(value);
  return normalized.length > 0 ? normalized : NULL_SENTINEL;
}

function parseLocalDate(value: string): Date | null {
  if (!value) {
    return null;
  }

  const input = value.includes('T') ? value : `${value}T18:00:00.000Z`;
  const parsed = new Date(input);

  if (Number.isNaN(parsed.getTime())) {
    return null;
  }

  return parsed;
}

function mapStatus(value: string): EventStatus {
  const normalized = value.trim().toLowerCase();

  if (normalized === 'published') {
    return EventStatus.PUBLISHED;
  }

  if (normalized === 'draft') {
    return EventStatus.DRAFT;
  }

  if (normalized === 'onsale') {
    return EventStatus.PUBLISHED;
  }

  if (normalized === 'offsale' || normalized === 'cancelled' || normalized === 'canceled') {
    return EventStatus.CANCELLED;
  }

  if (normalized === 'completed') {
    return EventStatus.COMPLETED;
  }

  return EventStatus.DRAFT;
}

function mapLocationType(value: string): LocationType {
  const normalized = value.trim().toLowerCase();
  if (normalized === 'virtual' || normalized === 'online') {
    return LocationType.ONLINE;
  }

  return LocationType.PHYSICAL;
}

function parseCapacity(value: unknown): number | null {
  if (typeof value === 'number' && Number.isFinite(value) && value >= 0) {
    return Math.floor(value);
  }

  if (typeof value === 'string' && value.trim().length > 0) {
    const parsed = Number.parseInt(value, 10);
    if (Number.isFinite(parsed) && parsed >= 0) {
      return parsed;
    }
  }

  return null;
}

function normalizeTag(value: string): string | null {
  const normalized = value.trim();

  if (!normalized) {
    return null;
  }

  if (normalized.toLowerCase() === 'undefined') {
    return null;
  }

  return normalized;
}

function getCliFilePath(): string | undefined {
  const fileFlagIndex = process.argv.findIndex((arg) => arg === '--file');
  if (fileFlagIndex === -1) {
    return undefined;
  }

  const candidate = process.argv[fileFlagIndex + 1];
  return candidate?.trim();
}

async function loadData3Events(): Promise<Data3Event[]> {
  const cliPath = getCliFilePath();
  const envPath = process.env.DATA3_EVENTS_FILE?.trim();

  const candidates = Array.from(
    new Set(
      [
        cliPath,
        envPath,
        resolve(process.cwd(), '../recommendation/data3.json'),
        resolve(process.cwd(), 'recommendation/data3.json'),
        resolve(process.cwd(), '../recommendation/www/data3.json'),
        resolve(process.cwd(), 'recommendation/www/data3.json'),
        '/app/recommendation/data3.json',
        '/app/recommendation/www/data3.json',
        '/app/public/data3.json',
        '/app/recommendation-data/data3.json',
      ].filter((value): value is string => Boolean(value && value.length > 0)),
    ),
  );

  for (const filePath of candidates) {
    try {
      const raw = await readFile(filePath, 'utf-8');
      const payload = JSON.parse(raw) as Data3Payload;

      if (!Array.isArray(payload.events)) {
        continue;
      }

      const events = payload.events.filter((item): item is Data3Event => {
        return typeof item === 'object' && item !== null;
      });

      console.log(`Loaded ${events.length} events from ${filePath}`);
      return events;
    } catch {
      continue;
    }
  }

  throw new Error(
    `Could not read data3.json. Tried: ${candidates.join(', ')}`,
  );
}

async function resolveOrganizerId(): Promise<string> {
  const existingOrganizer = await prisma.user.findFirst({
    where: { isOrganizer: true },
    select: { id: true },
  });

  if (existingOrganizer) {
    return existingOrganizer.id;
  }

  const anyUser = await prisma.user.findFirst({
    select: { id: true },
  });

  if (anyUser) {
    await prisma.user.update({
      where: { id: anyUser.id },
      data: { isOrganizer: true },
    });

    return anyUser.id;
  }

  const importerUser = await prisma.user.create({
    data: {
      email: 'data3-importer@uEvento.local',
      password: NULL_SENTINEL,
      firstName: NULL_SENTINEL,
      lastName: NULL_SENTINEL,
      isOrganizer: true,
      onboardingCompleted: true,
    },
    select: { id: true },
  });

  return importerUser.id;
}

function toDeterministicEventId(raw: Data3Event, index: number): string {
  const idPart = toRequiredString(raw.id);
  const urlPart = toOptionalString(raw.url);
  const datePart = toOptionalString(raw.localDate);
  const namePart = toRequiredString(raw.name);

  return uuidv5(`${idPart}|${urlPart}|${datePart}|${namePart}|${index}`, DATA3_NAMESPACE);
}

async function main() {
  console.log('Importing events from data3.json...');

  const organizerId = await resolveOrganizerId();
  const sourceEvents = await loadData3Events();

  const prepared = sourceEvents.map((raw, index) => {
    const id = toDeterministicEventId(raw, index);
    const title = toRequiredString(raw.name);
    const description = toOptionalString(raw.description);
    const countryCode = toOptionalString(raw.countryCode);
    const imageUrl = toOptionalString(raw.imageUrl);
    const status = mapStatus(toOptionalString(raw.STATUS ?? raw.status));

    const locationType = mapLocationType(toOptionalString(raw.locationType));
    const explicitLocation = toOptionalString(raw.location);
    const location =
      locationType === LocationType.ONLINE
        ? null
        : explicitLocation.length > 0
          ? explicitLocation
          : countryCode || null;

    const capacity = parseCapacity(raw.capacity);
    const remainingCapacityRaw =
      parseCapacity(raw.remainingCapacity) ?? parseCapacity(raw.ramainingCapacity);
    const remainingCapacity =
      capacity !== null && remainingCapacityRaw !== null
        ? Math.min(remainingCapacityRaw, capacity)
        : remainingCapacityRaw;

    const startTime =
      parseLocalDate(toOptionalString(raw.startTime)) ??
      parseLocalDate(toOptionalString(raw.localDate)) ??
      DEFAULT_START_TIME;
    const endTime =
      parseLocalDate(toOptionalString(raw.endTime)) ??
      new Date(startTime.getTime() + DEFAULT_DURATION_HOURS * 60 * 60 * 1000);

    const tags = Array.from(
      new Set(
        toOptionalString(raw.genre)
          .split(',')
          .map((part) => normalizeTag(part))
          .filter((tag): tag is string => tag !== null),
      ),
    );

    return {
      id,
      title,
      description,
      startTime,
      endTime,
      locationType,
      location,
      imageUrl,
      status,
      capacity,
      remainingCapacity,
      tags,
    };
  });

  const preparedIds = prepared.map((event) => event.id);
  const existingRows = await prisma.event.findMany({
    where: { id: { in: preparedIds } },
    select: { id: true },
  });
  const existingIdSet = new Set(existingRows.map((event) => event.id));

  let createdCount = 0;
  let updatedCount = 0;

  for (const event of prepared) {
    const alreadyExists = existingIdSet.has(event.id);

    await prisma.event.upsert({
      where: { id: event.id },
      update: {
        title: event.title,
        description: event.description,
        type: EventType.PUBLIC,
        startTime: event.startTime,
        endTime: event.endTime,
        locationType: event.locationType,
        location: event.location,
        imageUrl: event.imageUrl,
        status: event.status,
        capacity: event.capacity,
        remainingCapacity: event.remainingCapacity,
        organizerId,
        tags: {
          deleteMany: {},
          create: event.tags.map((tag) => ({ tag })),
        },
      },
      create: {
        id: event.id,
        title: event.title,
        description: event.description,
        type: EventType.PUBLIC,
        startTime: event.startTime,
        endTime: event.endTime,
        locationType: event.locationType,
        location: event.location,
        imageUrl: event.imageUrl,
        status: event.status,
        capacity: event.capacity,
        remainingCapacity: event.remainingCapacity,
        organizerId,
        tags: {
          create: event.tags.map((tag) => ({ tag })),
        },
      },
    });

    if (alreadyExists) {
      updatedCount += 1;
    } else {
      createdCount += 1;
    }
  }

  console.log(`Import complete. Created: ${createdCount}, Updated: ${updatedCount}`);
  console.log(`Total processed from data3.json: ${prepared.length}`);
}

main()
  .catch((error) => {
    console.error('data3 import failed:', error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
