import { PrismaClient, EventStatus, EventType, LocationType } from '@prisma/client';
import { readFile } from 'node:fs/promises';
import { resolve } from 'node:path';

const prisma = new PrismaClient();

/**
 * Add concrete column content templates here later.
 * Keep entries partial; script will fill missing fields with generated defaults.
 */
type EventSeedTemplate = Partial<{
  title: string;
  description: string;
  type: EventType;
  status: EventStatus;
  startTime: Date;
  endTime: Date;
  locationType: LocationType;
  location: string | null;
  capacity: number | null;
  tags: string[];
}>;

const EVENT_TEMPLATE_OVERRIDES: EventSeedTemplate[] = [];

const DAY_MS = 24 * 60 * 60 * 1000;
const DEFAULT_EVENT_COUNT = 400;
const DEFAULT_BATCH_SIZE = 40;
const DEFAULT_TAGS_PER_EVENT_MIN = 2;
const DEFAULT_TAGS_PER_EVENT_MAX = 4;

function toPositiveInt(value: string | undefined, fallback: number): number {
  const parsed = Number.parseInt(value ?? '', 10);
  if (!Number.isFinite(parsed) || parsed < 1) {
    return fallback;
  }

  return parsed;
}

function randomInt(min: number, max: number) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function pickRandom<T>(items: T[]): T {
  return items[randomInt(0, items.length - 1)];
}

function pickMany<T>(items: T[], count: number): T[] {
  const copy = [...items];
  const result: T[] = [];

  while (copy.length > 0 && result.length < count) {
    const index = randomInt(0, copy.length - 1);
    const [item] = copy.splice(index, 1);
    result.push(item);
  }

  return result;
}

async function loadTagPool(): Promise<string[]> {
  const configuredPath = process.env.RECOMMENDATION_TAGS_FILE?.trim();
  const paths = configuredPath
    ? [configuredPath]
    : [
        resolve(process.cwd(), '../recommendation/tags.json'),
        resolve(process.cwd(), 'recommendation/tags.json'),
      ];

  for (const path of paths) {
    try {
      const raw = await readFile(path, 'utf-8');
      const parsed = JSON.parse(raw) as { sub_category?: unknown };
      if (!Array.isArray(parsed.sub_category)) {
        continue;
      }

      const tags = parsed.sub_category
        .filter((entry): entry is string => typeof entry === 'string')
        .map((entry) => entry.trim())
        .filter((entry) => entry.length > 0);

      if (tags.length > 0) {
        return Array.from(new Set(tags));
      }
    } catch {
      continue;
    }
  }

  return ['General Interest', 'Networking', 'Workshop', 'Tech'];
}

async function loadOrganizerIds(): Promise<string[]> {
  const organizers = await prisma.user.findMany({
    where: {
      isOrganizer: true,
      OR: [
        { organizationProfile: null },
        { organizationProfile: { approvalStatus: 'APPROVED' } },
      ],
    },
    select: {
      id: true,
    },
  });

  return organizers.map((organizer) => organizer.id);
}

function buildGeneratedTemplate(index: number, tagPool: string[]): EventSeedTemplate {
  const startInDays = randomInt(1, 365);
  const startHour = randomInt(8, 20);
  const durationHours = randomInt(1, 6);

  const startTime = new Date(Date.now() + startInDays * DAY_MS);
  startTime.setHours(startHour, 0, 0, 0);

  const endTime = new Date(startTime.getTime() + durationHours * 60 * 60 * 1000);

  const locationType = Math.random() < 0.25 ? LocationType.ONLINE : LocationType.PHYSICAL;
  const capacity = Math.random() < 0.15 ? null : randomInt(25, 500);
  const tagsCount = randomInt(DEFAULT_TAGS_PER_EVENT_MIN, DEFAULT_TAGS_PER_EVENT_MAX);

  return {
    title: `Seeded Event ${index + 1}`,
    description: `Auto-generated event record #${index + 1}. Replace this text with real content later.`,
    type: Math.random() < 0.85 ? EventType.PUBLIC : EventType.PRIVATE,
    status: Math.random() < 0.9 ? EventStatus.PUBLISHED : EventStatus.DRAFT,
    startTime,
    endTime,
    locationType,
    location: locationType === LocationType.ONLINE ? null : `Venue ${randomInt(1, 120)}`,
    capacity,
    tags: pickMany(tagPool, tagsCount),
  };
}

function createEventData(
  index: number,
  organizerId: string,
  generated: EventSeedTemplate,
  tagPool: string[],
) {
  const now = new Date();
  const startInDays = randomInt(1, 365);
  const startHour = randomInt(8, 20);
  const durationHours = randomInt(1, 6);

  const defaultStart = new Date(now.getTime() + startInDays * DAY_MS);
  defaultStart.setHours(startHour, 0, 0, 0);
  const defaultEnd = new Date(defaultStart.getTime() + durationHours * 60 * 60 * 1000);

  const locationType = generated.locationType ?? LocationType.PHYSICAL;
  const tags = (generated.tags && generated.tags.length > 0)
    ? generated.tags
    : pickMany(tagPool, randomInt(DEFAULT_TAGS_PER_EVENT_MIN, DEFAULT_TAGS_PER_EVENT_MAX));

  const capacity = generated.capacity ?? null;

  return {
    title: generated.title ?? `Seeded Event ${index + 1}`,
    description:
      generated.description ??
      `Auto-generated event record #${index + 1}. Update seed templates with real column values.`,
    type: generated.type ?? EventType.PUBLIC,
    status: generated.status ?? EventStatus.PUBLISHED,
    startTime: generated.startTime ?? defaultStart,
    endTime: generated.endTime ?? defaultEnd,
    locationType,
    location:
      generated.location !== undefined
        ? generated.location
        : locationType === LocationType.ONLINE
          ? null
          : `Venue ${randomInt(1, 120)}`,
    capacity,
    remainingCapacity: capacity,
    organizerId,
    tags: {
      create: tags.map((tag) => ({ tag })),
    },
  };
}

async function seedEvents(totalEvents: number, batchSize: number) {
  const organizerIds = await loadOrganizerIds();
  if (organizerIds.length === 0) {
    throw new Error('No organizers found. Create at least one organizer before running event seed.');
  }

  const tagPool = await loadTagPool();
  console.log(`Using ${organizerIds.length} organizer(s) and ${tagPool.length} tag(s).`);

  let created = 0;

  for (let offset = 0; offset < totalEvents; offset += batchSize) {
    const currentBatchSize = Math.min(batchSize, totalEvents - offset);

    await prisma.$transaction(
      Array.from({ length: currentBatchSize }, (_, i) => {
        const absoluteIndex = offset + i;
        const organizerId = pickRandom(organizerIds);
        const generatedTemplate = buildGeneratedTemplate(absoluteIndex, tagPool);
        const mergedTemplate = {
          ...generatedTemplate,
          ...(EVENT_TEMPLATE_OVERRIDES[absoluteIndex] ?? {}),
        };

        const data = createEventData(
          absoluteIndex,
          organizerId,
          mergedTemplate,
          tagPool,
        );

        return prisma.event.create({ data });
      }),
    );

    created += currentBatchSize;
    console.log(`Created ${created}/${totalEvents} events...`);
  }

  return created;
}

async function main() {
  const totalEvents = toPositiveInt(process.env.EVENT_SEED_COUNT, DEFAULT_EVENT_COUNT);
  const batchSize = toPositiveInt(process.env.EVENT_SEED_BATCH_SIZE, DEFAULT_BATCH_SIZE);

  console.log('Seeding events...');
  console.log(`Target count: ${totalEvents}`);
  console.log(`Batch size: ${batchSize}`);

  const created = await seedEvents(totalEvents, batchSize);

  console.log(`Done. Seeded ${created} events.`);
}

main()
  .catch((error) => {
    console.error('Event seed failed:', error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
