import { PrismaClient, UserRole } from '@prisma/client';
import * as bcrypt from 'bcrypt';

const prisma = new PrismaClient();

// Stable UUIDs for seed data (so controller's ParseUUIDPipe accepts them)
const SEED_EVENT_1 = '00000000-0000-4000-a000-000000000001';
const SEED_EVENT_2 = '00000000-0000-4000-a000-000000000002';
const SEED_EVENT_3 = '00000000-0000-4000-a000-000000000003';



async function main() {
  console.log('🌱 Seeding database...\n');

  const interestNames = [
    // Technology & Development
    'Technology', 'Programming', 'Software', 'AI', 'Artificial Intelligence',
    'Machine Learning', 'Data Science', 'Blockchain', 'Crypto', 'Cybersecurity',
    'Web Development', 'Mobile', 'Cloud', 'DevOps', 'IoT',
    // Sports & Fitness
    'Sports', 'Football', 'Basketball', 'Tennis', 'Cricket', 'Running',
    'Fitness', 'Gym', 'Yoga', 'Swimming', 'Cycling', 'Hiking', 'Outdoors',
    // Arts & Entertainment
    'Music', 'Concert', 'Art', 'Painting', 'Photography', 'Design',
    'Graphic Design', 'Movies', 'Cinema', 'Theater', 'Dance', 'Literature',
    'Books', 'Writing', 'Poetry',
    // Science & Learning
    'Science', 'Physics', 'Chemistry', 'Biology', 'Astronomy', 'Mathematics',
    'Engineering', 'Research', 'Education', 'Learning', 'Workshop', 'Seminar',
    // Business & Finance
    'Business', 'Startup', 'Entrepreneurship', 'Finance', 'Investing',
    'Marketing', 'Sales', 'Networking', 'Leadership', 'Management',
    // Health & Wellness
    'Health', 'Wellness', 'Nutrition', 'Mental Health', 'Meditation',
    'Mindfulness', 'Healthcare', 'Self-Care',
    // Food & Drink
    'Food', 'Cooking', 'Baking', 'Dining', 'Wine', 'Coffee', 'Craft Beer', 'Mixology',
    // Travel & Places
    'Travel', 'Adventure', 'Exploration', 'Backpacking', 'Luxury', 'Cruises',
    // Gaming & Entertainment
    'Gaming', 'Esports', 'Board Games', 'Puzzles', 'Comics', 'Anime', 'Cosplay',
    // Lifestyle & Culture
    'Fashion', 'Beauty', 'Lifestyle', 'Sustainability', 'Environment',
    'Volunteering', 'Charity', 'Community',
    // Automotive & Transport
    'Automotive', 'Cars', 'Motorsports', 'Aviation',
    // Pets & Animals
    'Pets', 'Dogs', 'Cats', 'Animals',
    // Music Genres
    'Pop', 'Rock', 'Jazz', 'Classical', 'Electronic', 'Hip Hop', 'Rap', 'Indie', 'Folk',
    // Social & Relationships
    'Dating', 'Relationships', 'Parenting', 'Family', 'Singles',
    // Media & Content
    'Podcast', 'Streaming', 'Youtubers', 'Content', 'Blogging',
    // Causes & Movements
    'Social Justice', 'Politics', 'Activism', 'Human Rights', 'Climate',
  ]
  const interests = [];

  for (const name of interestNames) {
    const interest = await prisma.interest.upsert({
      where: { name },
      update: {},
      create: { name },
    });
    interests.push(interest);
    console.log(`  ✓ Interest: ${interest.name}`);
  }

  // ── 2) SUPER_ADMIN user ───────────────────────────────
  const adminPassword = await bcrypt.hash('Admin@1234', 12);
  const admin = await prisma.user.upsert({
    where: { email: 'admin@evento.com' },
    update: {},
    create: {
      email: 'admin@evento.com',
      password: adminPassword,
      firstName: 'Super',
      lastName: 'Admin',
      username: 'admin',
      role: UserRole.SUPER_ADMIN,
      onboardingCompleted: true,
      isOrganizer: true,
    },
  });
  console.log(`  ✓ SUPER_ADMIN: ${admin.email} (password: Admin@1234)`);

  // ── 2b) SUPER_ADMIN user (mrbit) ──────────────────────
  const mrbitPassword = await bcrypt.hash('password123', 12);
  const mrbit = await prisma.user.upsert({
    where: { email: 'mrbit@evento.com' },
    update: {},
    create: {
      email: 'mrbit@evento.com',
      password: mrbitPassword,
      firstName: 'Mr',
      lastName: 'Bit',
      username: 'mrbit',
      role: UserRole.SUPER_ADMIN,
      onboardingCompleted: true,
      isOrganizer: true,
    },
  });
  console.log(`  ✓ SUPER_ADMIN: ${mrbit.email} (password: password123)`);

  // ── 3) Normal user 1 (organizer) ──────────────────────
  const user1Password = await bcrypt.hash('User@1234', 12);
  const user1 = await prisma.user.upsert({
    where: { email: 'alice@evento.com' },
    update: {},
    create: {
      email: 'alice@evento.com',
      password: user1Password,
      firstName: 'Alice',
      lastName: 'Johnson',
      role: UserRole.USER,
      isOrganizer: true,
      onboardingCompleted: true,
    },
  });
  console.log(`  ✓ USER (organizer): ${user1.email} (password: User@1234)`);

  // Assign interests to user1
  for (const interest of interests) {
    await prisma.userInterest.upsert({
      where: { userId_interestId: { userId: user1.id, interestId: interest.id } },
      update: {},
      create: { userId: user1.id, interestId: interest.id },
    });
  }
  console.log(`    → interests: ${interestNames.join(', ')}`);

  // ── 4) Normal user 2 ─────────────────────────────────
  const user2Password = await bcrypt.hash('User@1234', 12);
  const user2 = await prisma.user.upsert({
    where: { email: 'bob@evento.com' },
    update: {},
    create: {
      email: 'bob@evento.com',
      password: user2Password,
      firstName: 'Bob',
      lastName: 'Smith',
      role: UserRole.USER,
      onboardingCompleted: false,
    },
  });
  console.log(`  ✓ USER: ${user2.email} (password: User@1234, onboarding pending)`);

  // Assign 1 interest to user2
  await prisma.userInterest.upsert({
    where: { userId_interestId: { userId: user2.id, interestId: interests[0].id } },
    update: {},
    create: { userId: user2.id, interestId: interests[0].id },
  });
  console.log(`    → interests: ${interests[0].name}`);

  // ── 5) Sample Events (organized by user1) ─────────────
  const event1 = await prisma.event.upsert({
    where: { id: SEED_EVENT_1 },
    update: {},
    create: {
      id: SEED_EVENT_1,
      title: 'Tech Meetup 2026',
      description: 'A meetup for tech enthusiasts — demos, talks, networking.',
      type: 'PUBLIC',
      status: 'PUBLISHED',
      startTime: new Date('2026-04-15T18:00:00Z'),
      endTime: new Date('2026-04-15T20:00:00Z'),
      locationType: 'PHYSICAL',
      location: 'Room 101, Main Building',
      capacity: 100,
      remainingCapacity: 100,
      organizerId: user1.id,
      tags: {
        create: [{ tag: 'Technology' }, { tag: 'Networking' }, { tag: 'Community' }],
      },
    },
  });
  console.log(`  ✓ Event: ${event1.title} (PUBLISHED)`);

  const event2 = await prisma.event.upsert({
    where: { id: SEED_EVENT_2 },
    update: {},
    create: {
      id: SEED_EVENT_2,
      title: 'Hackathon Spring 2026',
      description: '24-hour hackathon open to all university students.',
      type: 'PUBLIC',
      status: 'PUBLISHED',
      startTime: new Date('2026-05-10T09:00:00Z'),
      endTime: new Date('2026-05-11T09:00:00Z'),
      locationType: 'PHYSICAL',
      location: 'Innovation Lab, Building C',
      capacity: 50,
      remainingCapacity: 50,
      organizerId: user1.id,
      tags: {
        create: [{ tag: 'Programming' }, { tag: 'Technology' }, { tag: 'Education' }],
      },
    },
  });
  console.log(`  ✓ Event: ${event2.title} (PUBLISHED)`);

  const event3 = await prisma.event.upsert({
    where: { id: SEED_EVENT_3 },
    update: {},
    create: {
      id: SEED_EVENT_3,
      title: 'Workshop: Intro to TypeScript',
      description: 'Beginner-friendly TypeScript workshop.',
      type: 'PUBLIC',
      status: 'DRAFT',
      startTime: new Date('2026-06-01T14:00:00Z'),
      endTime: new Date('2026-06-01T16:00:00Z'),
      locationType: 'ONLINE',
      location: null,
      capacity: null,
      remainingCapacity: null,
      organizerId: user1.id,
    },
  });
  console.log(`  ✓ Event: ${event3.title} (DRAFT)`);

  // ── 6) Sample Bookings ────────────────────────────────
  const booking1 = await prisma.booking.upsert({
    where: { eventId_userId: { eventId: event1.id, userId: user2.id } },
    update: {},
    create: {
      eventId: event1.id,
      userId: user2.id,
      status: 'CONFIRMED',
    },
  });
  console.log(`  ✓ Booking: Bob → ${event1.title} (CONFIRMED)`);

  const booking2 = await prisma.booking.upsert({
    where: { eventId_userId: { eventId: event2.id, userId: user2.id } },
    update: {},
    create: {
      eventId: event2.id,
      userId: user2.id,
      status: 'PENDING',
    },
  });
  console.log(`  ✓ Booking: Bob → ${event2.title} (PENDING)`);

  // ── 7) Sample Notifications ───────────────────────────
  const SEED_NOTIF_1 = '00000000-0000-4000-a000-000000000011';
  await prisma.notification.upsert({
    where: { id: SEED_NOTIF_1 },
    update: {},
    create: {
      id: SEED_NOTIF_1,
      userId: user2.id,
      type: 'BOOKING_CONFIRMED',
      title: 'Booking Confirmed',
      message: `Your booking for "${event1.title}" has been confirmed!`,
      metadata: { eventId: event1.id },
    },
  });
  console.log(`  ✓ Notification: Booking confirmed for Bob`);

  // ── 8) Extra commenters / community members ───────────
  const communitySpecs = [
    { email: 'charlie@evento.com', firstName: 'Charlie', lastName: 'Garcia', username: 'charlie' },
    { email: 'diana@evento.com', firstName: 'Diana', lastName: 'Lopez', username: 'diana' },
    { email: 'eve@evento.com', firstName: 'Eve', lastName: 'Nakamura', username: 'eve' },
    { email: 'frank@evento.com', firstName: 'Frank', lastName: 'Müller', username: 'frank' },
    { email: 'grace@evento.com', firstName: 'Grace', lastName: 'Okafor', username: 'grace' },
  ];
  const commonPassword = await bcrypt.hash('User@1234', 12);
  const community: Awaited<ReturnType<typeof prisma.user.upsert>>[] = [];
  for (const spec of communitySpecs) {
    const u = await prisma.user.upsert({
      where: { email: spec.email },
      update: {},
      create: {
        email: spec.email,
        password: commonPassword,
        firstName: spec.firstName,
        lastName: spec.lastName,
        username: spec.username,
        role: UserRole.USER,
        onboardingCompleted: true,
      },
    });
    community.push(u);
    console.log(`  ✓ USER: ${u.email} (password: User@1234)`);
  }

  // ── 9) Organizations ──────────────────────────────────
  const SEED_ORG_1 = '00000000-0000-4000-b000-000000000001';
  const SEED_ORG_2 = '00000000-0000-4000-b000-000000000002';
  const SEED_ORG_3 = '00000000-0000-4000-b000-000000000003';

  // Ensure organizers are flagged as such
  await prisma.user.update({ where: { id: user1.id }, data: { isOrganizer: true } });
  await prisma.user.update({ where: { id: mrbit.id }, data: { isOrganizer: true } });

  const org1 = await prisma.organizationProfile.upsert({
    where: { id: SEED_ORG_1 },
    update: {},
    create: {
      id: SEED_ORG_1,
      userId: user1.id,
      name: 'Evento Tech Guild',
      description: 'Community for developers, designers, and tech enthusiasts.',
      approvalStatus: 'APPROVED',
      reviewedBy: admin.id,
      reviewedAt: new Date(),
    },
  });
  const org2 = await prisma.organizationProfile.upsert({
    where: { id: SEED_ORG_2 },
    update: {},
    create: {
      id: SEED_ORG_2,
      userId: mrbit.id,
      name: 'Mr.Bit Creators Collective',
      description: 'Writers, musicians, and visual artists sharing new work.',
      approvalStatus: 'APPROVED',
      reviewedBy: admin.id,
      reviewedAt: new Date(),
    },
  });
  const org3 = await prisma.organizationProfile.upsert({
    where: { id: SEED_ORG_3 },
    update: {},
    create: {
      id: SEED_ORG_3,
      userId: admin.id,
      name: 'Weekend Outdoors Club',
      description: 'Hiking, cycling, and open-air meetups every weekend.',
      approvalStatus: 'APPROVED',
      reviewedBy: admin.id,
      reviewedAt: new Date(),
    },
  });
  console.log(`  ✓ Orgs: ${org1.name}, ${org2.name}, ${org3.name}`);

  // Memberships — owners + a spread of community members
  const membershipSpecs: { org: typeof org1; userId: string; role: string; status: string }[] = [
    { org: org1, userId: user1.id, role: 'ADMIN', status: 'APPROVED' },
    { org: org1, userId: user2.id, role: 'MEMBER', status: 'APPROVED' },
    { org: org1, userId: community[0].id, role: 'MEMBER', status: 'APPROVED' },
    { org: org1, userId: community[1].id, role: 'MEMBER', status: 'APPROVED' },
    { org: org1, userId: community[2].id, role: 'MEMBER', status: 'PENDING' },
    { org: org2, userId: mrbit.id, role: 'ADMIN', status: 'APPROVED' },
    { org: org2, userId: community[1].id, role: 'MEMBER', status: 'APPROVED' },
    { org: org2, userId: community[3].id, role: 'MEMBER', status: 'APPROVED' },
    { org: org2, userId: community[4].id, role: 'MEMBER', status: 'APPROVED' },
    { org: org3, userId: admin.id, role: 'ADMIN', status: 'APPROVED' },
    { org: org3, userId: user1.id, role: 'MEMBER', status: 'APPROVED' },
    { org: org3, userId: community[0].id, role: 'MEMBER', status: 'APPROVED' },
    { org: org3, userId: community[3].id, role: 'MEMBER', status: 'PENDING' },
  ];
  for (const m of membershipSpecs) {
    await prisma.organizationMembership.upsert({
      where: { organizationId_userId: { organizationId: m.org.id, userId: m.userId } },
      update: {},
      create: {
        organizationId: m.org.id,
        userId: m.userId,
        role: m.role,
        status: m.status,
      },
    });
  }
  console.log(`  ✓ Memberships: ${membershipSpecs.length}`);

  // Organization chat messages
  const orgChatSpecs = [
    { org: org1, user: user1, text: 'Welcome to the Tech Guild! Introduce yourselves 👋' },
    { org: org1, user: community[0], text: 'Hey folks, Charlie here — backend dev focusing on Go.' },
    { org: org1, user: community[1], text: 'Diana, product designer. Excited to meet everyone!' },
    { org: org1, user: user2, text: 'Anyone going to the Hackathon next month?' },
    { org: org2, user: mrbit, text: 'Dropping a new short story this week — feedback welcome.' },
    { org: org2, user: community[3], text: 'I can do the cover art if you need one.' },
    { org: org3, user: admin, text: 'Saturday hike is confirmed — bring water!' },
    { org: org3, user: community[0], text: 'Count me in. What trail are we doing?' },
  ];
  for (const spec of orgChatSpecs) {
    const exists = await prisma.organizationMessage.findFirst({
      where: { organizationId: spec.org.id, userId: spec.user.id, content: spec.text },
    });
    if (!exists) {
      await prisma.organizationMessage.create({
        data: {
          organizationId: spec.org.id,
          userId: spec.user.id,
          username: spec.user.username ?? spec.user.firstName,
          content: spec.text,
        },
      });
    }
  }
  console.log(`  ✓ Organization messages: ${orgChatSpecs.length}`);

  // ── 10) Extra Events (org-linked organizers) ──────────
  const SEED_EVENT_4 = '00000000-0000-4000-a000-000000000004';
  const SEED_EVENT_5 = '00000000-0000-4000-a000-000000000005';
  const SEED_EVENT_6 = '00000000-0000-4000-a000-000000000006';

  const event4 = await prisma.event.upsert({
    where: { id: SEED_EVENT_4 },
    update: {},
    create: {
      id: SEED_EVENT_4,
      title: 'Acoustic Night at the Loft',
      description: 'Intimate acoustic session featuring local singer-songwriters.',
      type: 'PUBLIC',
      status: 'PUBLISHED',
      startTime: new Date('2026-05-20T19:30:00Z'),
      endTime: new Date('2026-05-20T22:30:00Z'),
      locationType: 'PHYSICAL',
      location: 'The Loft, 42 Rue des Arts',
      capacity: 60,
      remainingCapacity: 55,
      organizerId: mrbit.id,
      tags: { create: [{ tag: 'Music' }, { tag: 'Indie' }, { tag: 'Community' }] },
    },
  });
  const event5 = await prisma.event.upsert({
    where: { id: SEED_EVENT_5 },
    update: {},
    create: {
      id: SEED_EVENT_5,
      title: 'Sunday Trail Run — 10K',
      description: 'Group trail run along the river. All paces welcome.',
      type: 'PUBLIC',
      status: 'PUBLISHED',
      startTime: new Date('2026-04-26T08:00:00Z'),
      endTime: new Date('2026-04-26T10:00:00Z'),
      locationType: 'PHYSICAL',
      location: 'Riverside Park entrance',
      capacity: 80,
      remainingCapacity: 72,
      organizerId: admin.id,
      tags: { create: [{ tag: 'Running' }, { tag: 'Outdoors' }, { tag: 'Fitness' }] },
    },
  });
  const event6 = await prisma.event.upsert({
    where: { id: SEED_EVENT_6 },
    update: {},
    create: {
      id: SEED_EVENT_6,
      title: 'AI for Product Managers — Online',
      description: 'Live webinar on applying LLMs to product decisions.',
      type: 'PUBLIC',
      status: 'PUBLISHED',
      startTime: new Date('2026-05-03T17:00:00Z'),
      endTime: new Date('2026-05-03T18:30:00Z'),
      locationType: 'ONLINE',
      location: null,
      capacity: 500,
      remainingCapacity: 480,
      organizerId: user1.id,
      tags: { create: [{ tag: 'AI' }, { tag: 'Product' }, { tag: 'Webinar' }] },
    },
  });
  console.log(`  ✓ Events: +${event4.title}, ${event5.title}, ${event6.title}`);

  // Bookings for the new events
  const extraBookings: { eventId: string; userId: string; status: 'CONFIRMED' | 'PENDING' }[] = [
    { eventId: event4.id, userId: community[0].id, status: 'CONFIRMED' },
    { eventId: event4.id, userId: community[1].id, status: 'CONFIRMED' },
    { eventId: event4.id, userId: community[3].id, status: 'PENDING' },
    { eventId: event5.id, userId: user2.id, status: 'CONFIRMED' },
    { eventId: event5.id, userId: community[0].id, status: 'CONFIRMED' },
    { eventId: event5.id, userId: community[2].id, status: 'PENDING' },
    { eventId: event6.id, userId: community[1].id, status: 'CONFIRMED' },
    { eventId: event6.id, userId: community[4].id, status: 'CONFIRMED' },
    { eventId: event6.id, userId: user2.id, status: 'CONFIRMED' },
  ];
  for (const b of extraBookings) {
    await prisma.booking.upsert({
      where: { eventId_userId: { eventId: b.eventId, userId: b.userId } },
      update: {},
      create: b,
    });
  }
  console.log(`  ✓ Bookings: +${extraBookings.length}`);

  // ── 11) Event comments with nested replies ────────────
  type CommentSpec = {
    id: string;
    eventId: string;
    user: { id: string; username: string | null; firstName: string };
    content: string;
    parentId?: string;
  };
  const uname = (u: { username: string | null; firstName: string }) => u.username ?? u.firstName;
  const commentSpecs: CommentSpec[] = [
    // Event 1 — Tech Meetup
    { id: 'c0000000-0000-4000-c000-000000000001', eventId: event1.id, user: user2, content: 'Looking forward to the demos! Any lineup preview?' },
    { id: 'c0000000-0000-4000-c000-000000000002', eventId: event1.id, user: user1, content: 'We\'ll publish the schedule next week — four talks plus lightning demos.', parentId: 'c0000000-0000-4000-c000-000000000001' },
    { id: 'c0000000-0000-4000-c000-000000000003', eventId: event1.id, user: community[0], content: 'Will the talks be recorded?', parentId: 'c0000000-0000-4000-c000-000000000001' },
    { id: 'c0000000-0000-4000-c000-000000000004', eventId: event1.id, user: user1, content: 'Yes, uploaded to YouTube within a week.', parentId: 'c0000000-0000-4000-c000-000000000003' },
    { id: 'c0000000-0000-4000-c000-000000000005', eventId: event1.id, user: community[1], content: 'Is there parking nearby?' },
    { id: 'c0000000-0000-4000-c000-000000000006', eventId: event1.id, user: community[2], content: 'Yep, public garage two blocks east.', parentId: 'c0000000-0000-4000-c000-000000000005' },

    // Event 2 — Hackathon
    { id: 'c0000000-0000-4000-c000-000000000010', eventId: event2.id, user: community[0], content: 'Team of three looking for a fourth — backend focus.' },
    { id: 'c0000000-0000-4000-c000-000000000011', eventId: event2.id, user: community[3], content: 'I\'m in if you still need someone. Go/Rust background.', parentId: 'c0000000-0000-4000-c000-000000000010' },
    { id: 'c0000000-0000-4000-c000-000000000012', eventId: event2.id, user: community[0], content: 'Perfect, DM me.', parentId: 'c0000000-0000-4000-c000-000000000011' },
    { id: 'c0000000-0000-4000-c000-000000000013', eventId: event2.id, user: user2, content: 'Are external APIs allowed or is it self-contained only?' },
    { id: 'c0000000-0000-4000-c000-000000000014', eventId: event2.id, user: user1, content: 'External APIs are fine as long as credentials aren\'t shared.', parentId: 'c0000000-0000-4000-c000-000000000013' },

    // Event 4 — Acoustic Night
    { id: 'c0000000-0000-4000-c000-000000000020', eventId: event4.id, user: community[1], content: 'Last one was amazing — can\'t wait for this lineup.' },
    { id: 'c0000000-0000-4000-c000-000000000021', eventId: event4.id, user: mrbit, content: 'Thanks! This one has two new performers plus a returning favorite.', parentId: 'c0000000-0000-4000-c000-000000000020' },
    { id: 'c0000000-0000-4000-c000-000000000022', eventId: event4.id, user: community[3], content: 'Any chance of a livestream for folks out of town?' },
    { id: 'c0000000-0000-4000-c000-000000000023', eventId: event4.id, user: mrbit, content: 'Testing a stream this time — link will go out to attendees day-of.', parentId: 'c0000000-0000-4000-c000-000000000022' },

    // Event 5 — Trail Run
    { id: 'c0000000-0000-4000-c000-000000000030', eventId: event5.id, user: community[2], content: 'Is 10K flat or are there hills?' },
    { id: 'c0000000-0000-4000-c000-000000000031', eventId: event5.id, user: admin, content: 'Mostly flat, one short climb around the 6K mark.', parentId: 'c0000000-0000-4000-c000-000000000030' },
    { id: 'c0000000-0000-4000-c000-000000000032', eventId: event5.id, user: user2, content: 'Bringing a friend — do I need to register them separately?' },
    { id: 'c0000000-0000-4000-c000-000000000033', eventId: event5.id, user: admin, content: 'Yes please, one booking per runner so we have a head count.', parentId: 'c0000000-0000-4000-c000-000000000032' },

    // Event 6 — AI Webinar
    { id: 'c0000000-0000-4000-c000-000000000040', eventId: event6.id, user: community[4], content: 'Will the session cover evals or just prompt patterns?' },
    { id: 'c0000000-0000-4000-c000-000000000041', eventId: event6.id, user: user1, content: 'Second half is entirely evals — offline and online.', parentId: 'c0000000-0000-4000-c000-000000000040' },
    { id: 'c0000000-0000-4000-c000-000000000042', eventId: event6.id, user: community[1], content: 'Any pre-reads you\'d recommend?' },
    { id: 'c0000000-0000-4000-c000-000000000043', eventId: event6.id, user: user1, content: 'Pushing a short reading list to the event page tomorrow.', parentId: 'c0000000-0000-4000-c000-000000000042' },
  ];

  for (const c of commentSpecs) {
    await prisma.eventComment.upsert({
      where: { id: c.id },
      update: {},
      create: {
        id: c.id,
        eventId: c.eventId,
        userId: c.user.id,
        username: uname(c.user),
        content: c.content,
        parentId: c.parentId ?? null,
      },
    });
  }
  console.log(`  ✓ Comments (with replies): ${commentSpecs.length}`);

  // Votes on a handful of comments — upvotes from varied users
  const voteSpecs: { commentId: string; userId: string; value: number }[] = [
    { commentId: 'c0000000-0000-4000-c000-000000000002', userId: user2.id, value: 1 },
    { commentId: 'c0000000-0000-4000-c000-000000000002', userId: community[0].id, value: 1 },
    { commentId: 'c0000000-0000-4000-c000-000000000004', userId: community[1].id, value: 1 },
    { commentId: 'c0000000-0000-4000-c000-000000000011', userId: community[0].id, value: 1 },
    { commentId: 'c0000000-0000-4000-c000-000000000014', userId: user2.id, value: 1 },
    { commentId: 'c0000000-0000-4000-c000-000000000021', userId: community[1].id, value: 1 },
    { commentId: 'c0000000-0000-4000-c000-000000000031', userId: community[2].id, value: 1 },
    { commentId: 'c0000000-0000-4000-c000-000000000041', userId: community[4].id, value: 1 },
    { commentId: 'c0000000-0000-4000-c000-000000000022', userId: community[1].id, value: -1 },
  ];
  for (const v of voteSpecs) {
    await prisma.commentVote.upsert({
      where: { commentId_userId: { commentId: v.commentId, userId: v.userId } },
      update: { value: v.value },
      create: v,
    });
  }
  console.log(`  ✓ Comment votes: ${voteSpecs.length}`);

  // ── 12) A few friendships ─────────────────────────────
  const friendSpecs: { requesterId: string; receiverId: string; status: 'PENDING' | 'ACCEPTED' }[] = [
    { requesterId: user1.id, receiverId: user2.id, status: 'ACCEPTED' },
    { requesterId: user2.id, receiverId: community[0].id, status: 'ACCEPTED' },
    { requesterId: community[0].id, receiverId: community[1].id, status: 'ACCEPTED' },
    { requesterId: community[2].id, receiverId: user1.id, status: 'PENDING' },
    { requesterId: community[3].id, receiverId: mrbit.id, status: 'ACCEPTED' },
  ];
  for (const f of friendSpecs) {
    await prisma.friendship.upsert({
      where: { requesterId_receiverId: { requesterId: f.requesterId, receiverId: f.receiverId } },
      update: {},
      create: f,
    });
  }
  console.log(`  ✓ Friendships: ${friendSpecs.length}`);

  console.log('\n✅ Seed complete!');
}

main()
  .catch((e) => {
    console.error('❌ Seed failed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
