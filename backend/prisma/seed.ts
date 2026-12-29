import { randomBytes } from 'crypto';
import { PrismaClient } from '@prisma/client';
import * as bcrypt from 'bcrypt';

const prisma = new PrismaClient();

// Never hardcode demo passwords here: this repository is public.
const ADMIN_PASSWORD = process.env.SEED_ADMIN_PASSWORD || randomBytes(24).toString('hex');
const USER_PASSWORD = process.env.SEED_USER_PASSWORD || randomBytes(24).toString('hex');

async function hashPassword(plain: string) {
  return bcrypt.hash(plain, 12);
}

async function main() {
  console.log('🌱 Starting seed...');

  // ─────────────────────────────────────────────────────────
  // INTERESTS
  // ─────────────────────────────────────────────────────────
  const interestNames = [
    'Music', 'Technology', 'Sports', 'Art', 'Food & Drink',
    'Gaming', 'Travel', 'Photography', 'Fashion', 'Business',
    'Health & Wellness', 'Science', 'Comedy', 'Film', 'Dance',
  ];

  const interestMap: Record<string, string> = {};
  for (const name of interestNames) {
    const interest = await prisma.interest.upsert({
      where: { name },
      update: {},
      create: { name },
    });
    interestMap[name] = interest.id;
  }
  console.log('✔ Interests seeded');

  // ─────────────────────────────────────────────────────────
  // SUPER ADMINS  (mrbit + the 4 already handled by ensureAdminUsersExist)
  // We upsert mrbit here so the seed is self-contained.
  // ─────────────────────────────────────────────────────────
  const admins = [
    { username: 'mrbit',    email: 'mrbit@evento.com',    firstName: 'Mr.',    lastName: 'Bit' },
    { username: 'prizmo',   email: 'prizmo@evento.com',   firstName: 'Prizmo', lastName: '_' },
    { username: 'ayoub',    email: 'ayoub@evento.com',    firstName: 'Ayoub',  lastName: '_' },
    { username: 'ahmed',    email: 'ahmed@evento.com',    firstName: 'Ahmed',  lastName: '_' },
    { username: 'jotaro',   email: 'jotaro@evento.com',   firstName: 'JOtaro', lastName: '_' },
  ];

  const adminMap: Record<string, string> = {};
  for (const a of admins) {
    const pw = await hashPassword(ADMIN_PASSWORD);
    const user = await prisma.user.upsert({
      where: { email: a.email },
      update: { role: 'SUPER_ADMIN', onboardingCompleted: true, username: a.username },
      create: {
        email: a.email,
        username: a.username,
        password: pw,
        firstName: a.firstName,
        lastName: a.lastName,
        role: 'SUPER_ADMIN',
        onboardingCompleted: true,
        avatarUrl: `https://api.dicebear.com/7.x/initials/svg?seed=${a.username}`,
      },
    });
    adminMap[a.username] = user.id;
  }
  console.log('✔ Super admins seeded');

  // ─────────────────────────────────────────────────────────
  // REGULAR USERS  (organizers + regular members)
  // ─────────────────────────────────────────────────────────
  const regularUsers = [
    // organizers
    { username: 'techwave_org',   email: 'techwave@evento.com',   firstName: 'Tech',   lastName: 'Wave',    isOrganizer: true,  orgName: 'TechWave Events',     orgDesc: 'Leading tech conferences and hackathons across the globe.' },
    { username: 'beatflow_org',   email: 'beatflow@evento.com',   firstName: 'Beat',   lastName: 'Flow',    isOrganizer: true,  orgName: 'BeatFlow Productions', orgDesc: 'We bring world-class music experiences to life.' },
    { username: 'artspace_org',   email: 'artspace@evento.com',   firstName: 'Art',    lastName: 'Space',   isOrganizer: true,  orgName: 'ArtSpace Collective',  orgDesc: 'Celebrating creativity through exhibitions and workshops.' },
    { username: 'sportzone_org',  email: 'sportzone@evento.com',  firstName: 'Sport',  lastName: 'Zone',    isOrganizer: true,  orgName: 'SportZone Athletics',  orgDesc: 'Organizing competitive and recreational sports events.' },
    // regular members
    { username: 'alex_m',         email: 'alex@evento.com',       firstName: 'Alex',   lastName: 'Morgan',  isOrganizer: false },
    { username: 'sara_k',         email: 'sara@evento.com',       firstName: 'Sara',   lastName: 'Kim',     isOrganizer: false },
    { username: 'leo_g',          email: 'leo@evento.com',        firstName: 'Leo',    lastName: 'Garcia',  isOrganizer: false },
    { username: 'maya_r',         email: 'maya@evento.com',       firstName: 'Maya',   lastName: 'Ross',    isOrganizer: false },
    { username: 'daniel_t',       email: 'daniel@evento.com',     firstName: 'Daniel', lastName: 'Torres',  isOrganizer: false },
    { username: 'nina_b',         email: 'nina@evento.com',       firstName: 'Nina',   lastName: 'Brown',   isOrganizer: false },
  ];

  const userMap: Record<string, string> = {};  // username → id
  const orgMap: Record<string, string> = {};   // orgName → org profile id

  for (const u of regularUsers) {
    const pw = await hashPassword(USER_PASSWORD);
    const existing = await prisma.user.findUnique({ where: { email: u.email } });

    let user: any;
    if (existing) {
      user = existing;
      await prisma.user.update({
        where: { id: existing.id },
        data: { onboardingCompleted: true, isOrganizer: u.isOrganizer },
      });
    } else {
      const createData: any = {
        email: u.email,
        username: u.username,
        password: pw,
        firstName: u.firstName,
        lastName: u.lastName,
        isOrganizer: u.isOrganizer,
        onboardingCompleted: true,
        avatarUrl: `https://api.dicebear.com/7.x/initials/svg?seed=${u.username}`,
      };
      if (u.isOrganizer) {
        createData.organizationProfile = {
          create: {
            name: (u as any).orgName,
            description: (u as any).orgDesc,
            approvalStatus: 'APPROVED',
          },
        };
      }
      user = await prisma.user.create({ data: createData, include: { organizationProfile: true } });
    }
    userMap[u.username] = user.id;

    if (u.isOrganizer) {
      const orgProfile = await prisma.organizationProfile.findUnique({ where: { userId: user.id } });
      if (!orgProfile) {
        const created = await prisma.organizationProfile.create({
          data: {
            userId: user.id,
            name: (u as any).orgName,
            description: (u as any).orgDesc,
            approvalStatus: 'APPROVED',
          },
        });
        orgMap[(u as any).orgName] = created.id;
      } else {
        orgMap[orgProfile.name] = orgProfile.id;
      }
    }
  }
  console.log('✔ Regular users seeded');

  // ─────────────────────────────────────────────────────────
  // USER INTERESTS
  // ─────────────────────────────────────────────────────────
  const userInterestAssignments: Array<[string, string[]]> = [
    ['alex_m',        ['Music', 'Technology', 'Gaming']],
    ['sara_k',        ['Art', 'Photography', 'Fashion']],
    ['leo_g',         ['Sports', 'Health & Wellness', 'Travel']],
    ['maya_r',        ['Food & Drink', 'Travel', 'Dance']],
    ['daniel_t',      ['Technology', 'Science', 'Business']],
    ['nina_b',        ['Film', 'Comedy', 'Music']],
    ['techwave_org',  ['Technology', 'Business', 'Science']],
    ['beatflow_org',  ['Music', 'Dance', 'Art']],
    ['artspace_org',  ['Art', 'Photography', 'Film']],
    ['sportzone_org', ['Sports', 'Health & Wellness']],
  ];

  for (const [username, interests] of userInterestAssignments) {
    const uid = userMap[username];
    if (!uid) continue;
    for (const name of interests) {
      const iid = interestMap[name];
      if (!iid) continue;
      await prisma.userInterest.upsert({
        where: { userId_interestId: { userId: uid, interestId: iid } },
        update: {},
        create: { userId: uid, interestId: iid },
      });
    }
  }
  console.log('✔ User interests seeded');

  // ─────────────────────────────────────────────────────────
  // EVENTS
  // ─────────────────────────────────────────────────────────
  const now = new Date();
  const d = (daysFromNow: number) => new Date(now.getTime() + daysFromNow * 86_400_000);

  const eventsData = [
    // TechWave Events
    {
      title: 'AI & The Future of Work',
      description: 'A deep-dive conference exploring how artificial intelligence is reshaping industries, jobs, and society. Featuring keynotes from leading researchers and live demos.',
      type: 'PUBLIC' as const,
      status: 'PUBLISHED' as const,
      locationType: 'PHYSICAL' as const,
      location: 'San Francisco Convention Center, CA',
      startTime: d(7),
      endTime: d(8),
      capacity: 500,
      remainingCapacity: 387,
      organizerUsername: 'techwave_org',
      tags: ['technology', 'ai', 'conference'],
    },
    {
      title: '48h Hackathon: Build for Good',
      description: 'Join developers, designers, and entrepreneurs for an action-packed 48-hour hackathon. Build solutions for climate, education, or healthcare. Prizes for the top 3 teams!',
      type: 'PUBLIC' as const,
      status: 'PUBLISHED' as const,
      locationType: 'PHYSICAL' as const,
      location: 'TechHub Berlin, Germany',
      startTime: d(14),
      endTime: d(16),
      capacity: 200,
      remainingCapacity: 142,
      organizerUsername: 'techwave_org',
      tags: ['hackathon', 'technology', 'coding'],
    },
    // BeatFlow Productions
    {
      title: 'Neon Nights Music Festival',
      description: 'Three stages, twelve artists, one unforgettable night. Neon Nights is the region\'s premier electronic music festival featuring local and international DJs.',
      type: 'PUBLIC' as const,
      status: 'PUBLISHED' as const,
      locationType: 'PHYSICAL' as const,
      location: 'Parc de la Villette, Paris, France',
      startTime: d(10),
      endTime: d(11),
      capacity: 3000,
      remainingCapacity: 2141,
      organizerUsername: 'beatflow_org',
      tags: ['music', 'festival', 'edm'],
    },
    {
      title: 'Acoustic Sessions Vol. 4',
      description: 'An intimate evening of acoustic performances in a cozy venue. Limited seating. Bring a friend and discover incredible emerging artists.',
      type: 'PUBLIC' as const,
      status: 'PUBLISHED' as const,
      locationType: 'PHYSICAL' as const,
      location: 'The Loft, Amsterdam, Netherlands',
      startTime: d(5),
      endTime: d(5),
      capacity: 80,
      remainingCapacity: 23,
      organizerUsername: 'beatflow_org',
      tags: ['music', 'acoustic', 'live'],
    },
    // ArtSpace Collective
    {
      title: 'Urban Murals: An Open Exhibition',
      description: 'Walk through the city and discover 30 new murals commissioned by ArtSpace. Free guided tours every Saturday. This is street art at its finest.',
      type: 'PUBLIC' as const,
      status: 'PUBLISHED' as const,
      locationType: 'PHYSICAL' as const,
      location: 'Shoreditch, London, UK',
      startTime: d(3),
      endTime: d(30),
      capacity: null,
      remainingCapacity: null,
      organizerUsername: 'artspace_org',
      tags: ['art', 'exhibition', 'street-art'],
    },
    {
      title: 'Portrait Photography Workshop',
      description: 'Learn the secrets of professional portrait photography from award-winning photographer Leila Marks. Covers lighting, composition, and post-processing.',
      type: 'PUBLIC' as const,
      status: 'PUBLISHED' as const,
      locationType: 'PHYSICAL' as const,
      location: 'ArtSpace Studio, Barcelona, Spain',
      startTime: d(20),
      endTime: d(20),
      capacity: 20,
      remainingCapacity: 11,
      organizerUsername: 'artspace_org',
      tags: ['photography', 'workshop', 'art'],
    },
    // SportZone Athletics
    {
      title: 'City Marathon 2026',
      description: 'The biggest running event of the year is back! Choose from a full marathon, half-marathon, or 10K fun run. All fitness levels welcome.',
      type: 'PUBLIC' as const,
      status: 'PUBLISHED' as const,
      locationType: 'PHYSICAL' as const,
      location: 'Downtown Madrid, Spain',
      startTime: d(21),
      endTime: d(21),
      capacity: 5000,
      remainingCapacity: 3287,
      organizerUsername: 'sportzone_org',
      tags: ['sports', 'running', 'marathon'],
    },
    {
      title: '5-a-Side Football Tournament',
      description: 'Register your team of 5 and compete in our Saturday football tournament. Group stages + knockout rounds. Trophies and medals for top 3 teams.',
      type: 'PUBLIC' as const,
      status: 'PUBLISHED' as const,
      locationType: 'PHYSICAL' as const,
      location: 'SportZone Arena, Dubai, UAE',
      startTime: d(12),
      endTime: d(12),
      capacity: 120,
      remainingCapacity: 60,
      organizerUsername: 'sportzone_org',
      tags: ['sports', 'football', 'tournament'],
    },
    // Online event
    {
      title: 'Web3 Developer Bootcamp (Online)',
      description: 'A 3-day live online bootcamp covering Solidity, smart contracts, dApps and DeFi fundamentals. Hands-on projects and mentorship included.',
      type: 'PUBLIC' as const,
      status: 'PUBLISHED' as const,
      locationType: 'ONLINE' as const,
      location: 'Zoom / Discord',
      startTime: d(9),
      endTime: d(11),
      capacity: 300,
      remainingCapacity: 189,
      organizerUsername: 'techwave_org',
      tags: ['technology', 'web3', 'online'],
    },
  ];

  const eventMap: Record<string, string> = {}; // title → id

  for (const e of eventsData) {
    const organizerId = userMap[e.organizerUsername];
    if (!organizerId) continue;

    const existing = await prisma.event.findFirst({
      where: { title: e.title, organizerId },
    });

    let event: any;
    if (existing) {
      event = existing;
    } else {
      const { organizerUsername, tags, ...eventFields } = e;
      event = await prisma.event.create({
        data: {
          ...eventFields,
          organizerId,
          tags: { create: tags.map((tag) => ({ tag })) },
        },
      });
    }
    eventMap[e.title] = event.id;
  }
  console.log('✔ Events seeded');

  // ─────────────────────────────────────────────────────────
  // BOOKINGS
  // ─────────────────────────────────────────────────────────
  const bookingsData: Array<{ userUsername: string; eventTitle: string; status: 'PENDING' | 'CONFIRMED' | 'CANCELLED' }> = [
    { userUsername: 'alex_m',   eventTitle: 'AI & The Future of Work',         status: 'CONFIRMED' },
    { userUsername: 'alex_m',   eventTitle: '48h Hackathon: Build for Good',    status: 'CONFIRMED' },
    { userUsername: 'sara_k',   eventTitle: 'Neon Nights Music Festival',       status: 'CONFIRMED' },
    { userUsername: 'sara_k',   eventTitle: 'Urban Murals: An Open Exhibition', status: 'CONFIRMED' },
    { userUsername: 'leo_g',    eventTitle: 'City Marathon 2026',               status: 'CONFIRMED' },
    { userUsername: 'leo_g',    eventTitle: '5-a-Side Football Tournament',     status: 'PENDING'   },
    { userUsername: 'maya_r',   eventTitle: 'Acoustic Sessions Vol. 4',         status: 'CONFIRMED' },
    { userUsername: 'maya_r',   eventTitle: 'Portrait Photography Workshop',    status: 'CONFIRMED' },
    { userUsername: 'daniel_t', eventTitle: 'Web3 Developer Bootcamp (Online)', status: 'CONFIRMED' },
    { userUsername: 'daniel_t', eventTitle: 'AI & The Future of Work',          status: 'CONFIRMED' },
    { userUsername: 'nina_b',   eventTitle: 'Neon Nights Music Festival',       status: 'PENDING'   },
    { userUsername: 'nina_b',   eventTitle: 'Acoustic Sessions Vol. 4',         status: 'CONFIRMED' },
  ];

  for (const b of bookingsData) {
    const userId = userMap[b.userUsername];
    const eventId = eventMap[b.eventTitle];
    if (!userId || !eventId) continue;
    await prisma.booking.upsert({
      where: { eventId_userId: { eventId, userId } },
      update: { status: b.status },
      create: { eventId, userId, status: b.status },
    });
  }
  console.log('✔ Bookings seeded');

  // ─────────────────────────────────────────────────────────
  // EVENT COMMENTS
  // ─────────────────────────────────────────────────────────
  type CommentInput = {
    eventTitle: string;
    authorUsername: string;
    content: string;
    replies?: Array<{ authorUsername: string; content: string }>;
  };

  const commentsData: CommentInput[] = [
    {
      eventTitle: 'AI & The Future of Work',
      authorUsername: 'alex_m',
      content: 'Really excited for this one! The lineup of speakers looks amazing.',
      replies: [
        { authorUsername: 'daniel_t', content: "Same here! I've been waiting for a conference like this." },
        { authorUsername: 'sara_k',   content: 'Will there be recordings available afterwards?' },
      ],
    },
    {
      eventTitle: 'AI & The Future of Work',
      authorUsername: 'daniel_t',
      content: "I attended last year's edition — absolutely world-class production. Highly recommend.",
    },
    {
      eventTitle: 'Neon Nights Music Festival',
      authorUsername: 'sara_k',
      content: "Can't wait for this! The venue is perfect for a night festival.",
      replies: [
        { authorUsername: 'nina_b', content: 'I heard the headliner is incredible live 🔥' },
      ],
    },
    {
      eventTitle: 'Neon Nights Music Festival',
      authorUsername: 'nina_b',
      content: "Will food stalls be available inside? Couldn't find info on this.",
    },
    {
      eventTitle: 'City Marathon 2026',
      authorUsername: 'leo_g',
      content: 'Just registered for the full marathon! Training hard for the next 3 weeks.',
      replies: [
        { authorUsername: 'maya_r', content: 'Good luck! The route through downtown is beautiful.' },
      ],
    },
    {
      eventTitle: '5-a-Side Football Tournament',
      authorUsername: 'leo_g',
      content: 'Our team is ready. See everyone on the pitch! ⚽',
    },
    {
      eventTitle: 'Portrait Photography Workshop',
      authorUsername: 'sara_k',
      content: "Leila Marks is one of my favorite photographers — so happy she's doing this workshop!",
    },
    {
      eventTitle: 'Web3 Developer Bootcamp (Online)',
      authorUsername: 'daniel_t',
      content: 'Is prior Solidity experience required or is this beginner-friendly?',
      replies: [
        { authorUsername: 'alex_m', content: 'I think they mentioned all levels are welcome in the description.' },
      ],
    },
  ];

  for (const c of commentsData) {
    const eventId = eventMap[c.eventTitle];
    const userId = userMap[c.authorUsername];
    if (!eventId || !userId) continue;

    const existing = await prisma.eventComment.findFirst({
      where: { eventId, userId, content: c.content },
    });
    let parentComment: any;
    if (!existing) {
      const user = await prisma.user.findUnique({ where: { id: userId }, select: { username: true, firstName: true, lastName: true } });
      parentComment = await prisma.eventComment.create({
        data: {
          eventId,
          userId,
          username: user?.username ?? `${user?.firstName} ${user?.lastName}`,
          content: c.content,
        },
      });
    } else {
      parentComment = existing;
    }

    if (c.replies) {
      for (const r of c.replies) {
        const replyUserId = userMap[r.authorUsername];
        if (!replyUserId) continue;
        const existingReply = await prisma.eventComment.findFirst({
          where: { eventId, userId: replyUserId, content: r.content, parentId: parentComment.id },
        });
        if (!existingReply) {
          const replyUser = await prisma.user.findUnique({ where: { id: replyUserId }, select: { username: true, firstName: true, lastName: true } });
          await prisma.eventComment.create({
            data: {
              eventId,
              userId: replyUserId,
              username: replyUser?.username ?? `${replyUser?.firstName} ${replyUser?.lastName}`,
              content: r.content,
              parentId: parentComment.id,
            },
          });
        }
      }
    }
  }
  console.log('✔ Event comments seeded');

  // ─────────────────────────────────────────────────────────
  // EVENT CHAT MESSAGES
  // ─────────────────────────────────────────────────────────
  const chatData: Array<{ eventTitle: string; messages: Array<{ authorUsername: string; content: string }> }> = [
    {
      eventTitle: 'AI & The Future of Work',
      messages: [
        { authorUsername: 'alex_m',   content: 'Hey everyone! Who else is coming from out of town?' },
        { authorUsername: 'daniel_t', content: "Flying in from Berlin — can't wait!" },
        { authorUsername: 'alex_m',   content: "Nice! Let's coordinate and maybe grab dinner before the event." },
        { authorUsername: 'daniel_t', content: 'Sounds like a plan 🍽️' },
      ],
    },
    {
      eventTitle: 'Neon Nights Music Festival',
      messages: [
        { authorUsername: 'sara_k',  content: 'Who else is getting there early to catch the opening act?' },
        { authorUsername: 'nina_b',  content: 'Me! Doors open at 7pm right?' },
        { authorUsername: 'sara_k',  content: 'Yes, 7pm. Meet you near the main stage 🎶' },
        { authorUsername: 'nina_b',  content: "Perfect! Wearing the neon green jacket so I'm easy to spot 😄" },
        { authorUsername: 'maya_r',  content: "Count me in too! This is going to be legendary." },
      ],
    },
    {
      eventTitle: 'City Marathon 2026',
      messages: [
        { authorUsername: 'leo_g',   content: 'Anyone have tips on pacing for a first full marathon?' },
        { authorUsername: 'maya_r',  content: "Start slow — first 10km should feel easy. Don't go out too fast!" },
        { authorUsername: 'leo_g',   content: "Good advice, thanks! I'll remember that at the start line." },
      ],
    },
  ];

  for (const chat of chatData) {
    const eventId = eventMap[chat.eventTitle];
    if (!eventId) continue;
    for (const msg of chat.messages) {
      const userId = userMap[msg.authorUsername];
      if (!userId) continue;
      const existing = await prisma.eventChatMessage.findFirst({
        where: { eventId, userId, content: msg.content },
      });
      if (!existing) {
        const u = await prisma.user.findUnique({ where: { id: userId }, select: { username: true, firstName: true, lastName: true } });
        await prisma.eventChatMessage.create({
          data: {
            eventId,
            userId,
            username: u?.username ?? `${u?.firstName} ${u?.lastName}`,
            content: msg.content,
          },
        });
      }
    }
  }
  console.log('✔ Event chat messages seeded');

  // ─────────────────────────────────────────────────────────
  // FRIENDSHIPS
  // ─────────────────────────────────────────────────────────
  const friendships: Array<[string, string, 'ACCEPTED' | 'PENDING']> = [
    ['alex_m',   'sara_k',        'ACCEPTED'],
    ['alex_m',   'daniel_t',      'ACCEPTED'],
    ['alex_m',   'leo_g',         'ACCEPTED'],
    ['sara_k',   'maya_r',        'ACCEPTED'],
    ['sara_k',   'nina_b',        'ACCEPTED'],
    ['leo_g',    'daniel_t',      'ACCEPTED'],
    ['maya_r',   'nina_b',        'ACCEPTED'],
    ['daniel_t', 'nina_b',        'ACCEPTED'],
    // pending
    ['leo_g',    'maya_r',        'PENDING'],
    ['nina_b',   'alex_m',        'PENDING'],
  ];

  for (const [requesterUsername, receiverUsername, status] of friendships) {
    const requesterId = userMap[requesterUsername];
    const receiverId  = userMap[receiverUsername];
    if (!requesterId || !receiverId) continue;
    await prisma.friendship.upsert({
      where: { requesterId_receiverId: { requesterId, receiverId } },
      update: { status },
      create: { requesterId, receiverId, status },
    });
  }
  console.log('✔ Friendships seeded');

  // ─────────────────────────────────────────────────────────
  // DIRECT MESSAGES  (conversations between accepted friends)
  // ─────────────────────────────────────────────────────────
  type DMThread = { user1: string; user2: string; messages: Array<{ from: string; content: string }> };

  const dmThreads: DMThread[] = [
    {
      user1: 'alex_m', user2: 'sara_k',
      messages: [
        { from: 'alex_m',   content: 'Hey Sara! Did you see the new ArtSpace exhibition announcement?' },
        { from: 'sara_k',   content: "Yes!! I'm going for sure. Want to come along?" },
        { from: 'alex_m',   content: "Absolutely! Let's go on the opening weekend." },
        { from: 'sara_k',   content: "Perfect, I'll book us a time slot 🎨" },
      ],
    },
    {
      user1: 'alex_m', user2: 'daniel_t',
      messages: [
        { from: 'daniel_t', content: 'Alex, are you attending the Web3 bootcamp?' },
        { from: 'alex_m',   content: 'Already signed up! Have you?' },
        { from: 'daniel_t', content: 'Just registered now. Looking forward to the smart contracts module.' },
        { from: 'alex_m',   content: "Same! Let's compare notes during the sessions." },
      ],
    },
    {
      user1: 'sara_k', user2: 'nina_b',
      messages: [
        { from: 'nina_b', content: 'Sara are you going to the festival??' },
        { from: 'sara_k', content: 'Obviously 🎉 Meet you at the entrance at 7?' },
        { from: 'nina_b', content: "Deal! I'll bring earplugs just in case 😂" },
      ],
    },
    {
      user1: 'leo_g', user2: 'daniel_t',
      messages: [
        { from: 'leo_g',    content: 'Dan, any tips for the marathon prep?' },
        { from: 'daniel_t', content: 'Sleep well the night before and carb-load the day before! 🍝' },
        { from: 'leo_g',    content: 'Classic advice, thanks man!' },
      ],
    },
  ];

  for (const thread of dmThreads) {
    const id1 = userMap[thread.user1];
    const id2 = userMap[thread.user2];
    if (!id1 || !id2) continue;

    const [u1, u2] = [id1, id2].sort();
    let conv = await prisma.conversation.findUnique({
      where: { user1Id_user2Id: { user1Id: u1, user2Id: u2 } },
    });
    if (!conv) {
      conv = await prisma.conversation.create({
        data: { user1Id: u1, user2Id: u2 },
      });
    }

    for (const msg of thread.messages) {
      const senderId   = userMap[msg.from];
      const receiverId = msg.from === thread.user1 ? id2 : id1;
      const existing = await prisma.directMessage.findFirst({
        where: { conversationId: conv.id, senderId, content: msg.content },
      });
      if (!existing) {
        await prisma.directMessage.create({
          data: {
            conversationId: conv.id,
            senderId,
            receiverId,
            content: msg.content,
          },
        });
      }
    }

    await prisma.conversation.update({
      where: { id: conv.id },
      data: { lastMessageAt: new Date() },
    });
  }
  console.log('✔ Direct messages seeded');

  // ─────────────────────────────────────────────────────────
  // ORGANIZATION MEMBERSHIPS
  // ─────────────────────────────────────────────────────────
  const memberships: Array<{ orgName: string; memberUsername: string; status: string; role: string }> = [
    { orgName: 'TechWave Events',     memberUsername: 'alex_m',   status: 'APPROVED', role: 'MEMBER' },
    { orgName: 'TechWave Events',     memberUsername: 'daniel_t', status: 'APPROVED', role: 'MEMBER' },
    { orgName: 'BeatFlow Productions', memberUsername: 'sara_k',  status: 'APPROVED', role: 'MEMBER' },
    { orgName: 'BeatFlow Productions', memberUsername: 'nina_b',  status: 'APPROVED', role: 'MEMBER' },
    { orgName: 'ArtSpace Collective',  memberUsername: 'sara_k',  status: 'APPROVED', role: 'MEMBER' },
    { orgName: 'ArtSpace Collective',  memberUsername: 'maya_r',  status: 'PENDING',  role: 'MEMBER' },
    { orgName: 'SportZone Athletics',  memberUsername: 'leo_g',   status: 'APPROVED', role: 'MEMBER' },
    { orgName: 'SportZone Athletics',  memberUsername: 'daniel_t', status: 'PENDING', role: 'MEMBER' },
  ];

  for (const m of memberships) {
    const organizationId = orgMap[m.orgName];
    const userId = userMap[m.memberUsername];
    if (!organizationId || !userId) continue;
    await prisma.organizationMembership.upsert({
      where: { organizationId_userId: { organizationId, userId } },
      update: { status: m.status, role: m.role },
      create: { organizationId, userId, status: m.status, role: m.role },
    });
  }
  console.log('✔ Organization memberships seeded');

  // ─────────────────────────────────────────────────────────
  // ORGANIZATION MESSAGES
  // ─────────────────────────────────────────────────────────
  const orgMsgData: Array<{ orgName: string; messages: Array<{ authorUsername: string; content: string }> }> = [
    {
      orgName: 'TechWave Events',
      messages: [
        { authorUsername: 'techwave_org', content: 'Welcome to the TechWave community! Excited to have you all here.' },
        { authorUsername: 'alex_m',       content: 'Thanks for the invite! Really looking forward to the AI conference.' },
        { authorUsername: 'daniel_t',     content: 'Same! Anyone interested in forming a group to attend together?' },
        { authorUsername: 'techwave_org', content: "Great idea Daniel! We'll set up a meetup point at the registration desk." },
        { authorUsername: 'alex_m',       content: 'Perfect, count me in 👍' },
      ],
    },
    {
      orgName: 'BeatFlow Productions',
      messages: [
        { authorUsername: 'beatflow_org', content: 'Big announcement coming this Friday! Stay tuned 🔥' },
        { authorUsername: 'sara_k',       content: 'Oh this is exciting! New artist reveal?' },
        { authorUsername: 'nina_b',       content: "I have a feeling it's a surprise headliner for Neon Nights 👀" },
        { authorUsername: 'beatflow_org', content: "You'll see! Can't say anything yet 😄" },
      ],
    },
    {
      orgName: 'ArtSpace Collective',
      messages: [
        { authorUsername: 'artspace_org', content: 'The Shoreditch mural project is officially live! Go explore 🎨' },
        { authorUsername: 'sara_k',       content: 'Already walked the whole route this morning — absolutely stunning work!' },
        { authorUsername: 'artspace_org', content: 'So glad you enjoyed it Sara. The artists worked incredibly hard.' },
      ],
    },
    {
      orgName: 'SportZone Athletics',
      messages: [
        { authorUsername: 'sportzone_org', content: 'Registration for the City Marathon is now open. Grab your spot!' },
        { authorUsername: 'leo_g',         content: "Just signed up for the full marathon. Let's go!! 🏃" },
        { authorUsername: 'sportzone_org', content: "Amazing Leo! We'll have pacing guides posted on the website next week." },
      ],
    },
  ];

  for (const orgMsg of orgMsgData) {
    const organizationId = orgMap[orgMsg.orgName];
    if (!organizationId) continue;
    for (const msg of orgMsg.messages) {
      const userId = userMap[msg.authorUsername];
      if (!userId) continue;
      const existing = await prisma.organizationMessage.findFirst({
        where: { organizationId, userId, content: msg.content },
      });
      if (!existing) {
        const u = await prisma.user.findUnique({ where: { id: userId }, select: { username: true, firstName: true, lastName: true } });
        await prisma.organizationMessage.create({
          data: {
            organizationId,
            userId,
            username: u?.username ?? `${u?.firstName} ${u?.lastName}`,
            content: msg.content,
          },
        });
      }
    }
  }
  console.log('✔ Organization messages seeded');

  // ─────────────────────────────────────────────────────────
  // NOTIFICATIONS  (sample for a couple of users)
  // ─────────────────────────────────────────────────────────
  const notifData = [
    { username: 'alex_m',   type: 'BOOKING_CONFIRMED' as const, title: 'Booking Confirmed', message: 'Your booking for "AI & The Future of Work" has been confirmed.' },
    { username: 'alex_m',   type: 'BOOKING_CONFIRMED' as const, title: 'Booking Confirmed', message: 'Your booking for "48h Hackathon: Build for Good" has been confirmed.' },
    { username: 'sara_k',   type: 'BOOKING_CONFIRMED' as const, title: 'Booking Confirmed', message: 'Your booking for "Neon Nights Music Festival" has been confirmed.' },
    { username: 'leo_g',    type: 'BOOKING_CONFIRMED' as const, title: 'Booking Confirmed', message: 'Your booking for "City Marathon 2026" has been confirmed.' },
    { username: 'daniel_t', type: 'BOOKING_CONFIRMED' as const, title: 'Booking Confirmed', message: 'Your booking for "Web3 Developer Bootcamp (Online)" has been confirmed.' },
    { username: 'alex_m',   type: 'GENERAL' as const,           title: 'New Friend Request', message: 'Nina Brown sent you a friend request.' },
    { username: 'maya_r',   type: 'GENERAL' as const,           title: 'New Friend Request', message: 'Leo Garcia sent you a friend request.' },
  ];

  for (const n of notifData) {
    const userId = userMap[n.username];
    if (!userId) continue;
    const existing = await prisma.notification.findFirst({
      where: { userId, title: n.title, message: n.message },
    });
    if (!existing) {
      await prisma.notification.create({
        data: { userId, type: n.type, title: n.title, message: n.message },
      });
    }
  }
  console.log('✔ Notifications seeded');

  console.log('\n✅ Seed complete!');
  console.log('   Super admin login: username=mrbit (or prizmo/ayoub/ahmed/jotaro) (password: SEED_ADMIN_PASSWORD)');
  console.log('   Regular user login: username=alex_m (or sara_k/leo_g/maya_r/daniel_t/nina_b) (password: SEED_USER_PASSWORD)');
  console.log('   Organizer login:    username=techwave_org (or beatflow_org/artspace_org/sportzone_org) (password: SEED_USER_PASSWORD)');
}

main()
  .catch((e) => {
    console.error('❌ Seed failed:', e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
