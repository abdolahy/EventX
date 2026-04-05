import { Test, TestingModule } from '@nestjs/testing';
import { ChatService } from './chat.service';
import { PrismaService } from '../prisma/prisma.service';

describe('ChatService', () => {
  let service: ChatService;
  let prisma: any;

  const mockMessage = {
    id: 'msg-uuid-1',
    eventId: 'event-uuid-1',
    userId: 'user-uuid-1',
    username: 'JohnDoe',
    content: 'Hello everyone!',
    isModerated: false,
    createdAt: new Date(),
  };

  beforeEach(async () => {
    prisma = {
      eventChatMessage: {
        create: jest.fn(),
        findMany: jest.fn(),
      },
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ChatService,
        { provide: PrismaService, useValue: prisma },
      ],
    }).compile();

    service = module.get<ChatService>(ChatService);
  });

  afterEach(() => jest.clearAllMocks());

  // ─── saveMessage ───────────────────────────────────────────
  describe('saveMessage', () => {
    it('should save a chat message', async () => {
      prisma.eventChatMessage.create.mockResolvedValue(mockMessage);

      const result = await service.saveMessage({
        eventId: 'event-uuid-1',
        userId: 'user-uuid-1',
        username: 'JohnDoe',
        content: 'Hello everyone!',
      });

      expect(prisma.eventChatMessage.create).toHaveBeenCalledWith({
        data: {
          eventId: 'event-uuid-1',
          userId: 'user-uuid-1',
          username: 'JohnDoe',
          content: 'Hello everyone!',
        },
      });
      expect(result).toEqual(mockMessage);
    });

    it('should save empty content messages', async () => {
      prisma.eventChatMessage.create.mockResolvedValue({ ...mockMessage, content: '' });

      const result = await service.saveMessage({
        eventId: 'event-uuid-1',
        userId: 'user-uuid-1',
        username: 'JohnDoe',
        content: '',
      });

      expect(result.content).toBe('');
    });
  });

  // ─── getHistory ────────────────────────────────────────────
  describe('getHistory', () => {
    it('should return last 20 messages for an event', async () => {
      const messages = [mockMessage];
      prisma.eventChatMessage.findMany.mockResolvedValue(messages);

      const result = await service.getHistory('event-uuid-1');

      expect(prisma.eventChatMessage.findMany).toHaveBeenCalledWith({
        where: { eventId: 'event-uuid-1' },
        orderBy: { createdAt: 'desc' },
        take: 20,
      });
      expect(result).toEqual(messages);
    });

    it('should support cursor-based pagination', async () => {
      prisma.eventChatMessage.findMany.mockResolvedValue([]);

      await service.getHistory('event-uuid-1', 'cursor-id');

      expect(prisma.eventChatMessage.findMany).toHaveBeenCalledWith({
        where: { eventId: 'event-uuid-1' },
        orderBy: { createdAt: 'desc' },
        take: 20,
        skip: 1,
        cursor: { id: 'cursor-id' },
      });
    });

    it('should return empty array when no messages', async () => {
      prisma.eventChatMessage.findMany.mockResolvedValue([]);

      const result = await service.getHistory('event-uuid-1');

      expect(result).toEqual([]);
    });

    it('should not include cursor params when cursor is undefined', async () => {
      prisma.eventChatMessage.findMany.mockResolvedValue([]);

      await service.getHistory('event-uuid-1');

      const callArgs = prisma.eventChatMessage.findMany.mock.calls[0][0];
      expect(callArgs).not.toHaveProperty('skip');
      expect(callArgs).not.toHaveProperty('cursor');
    });
  });
});
