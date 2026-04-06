import { Test, TestingModule } from '@nestjs/testing';
import { ConfigService } from '@nestjs/config';
import { ChatGateway } from './chat.gateway';
import { ChatService } from './chat.service';

describe('ChatGateway', () => {
  let gateway: ChatGateway;
  let chatService: any;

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
    chatService = {
      saveMessage: jest.fn(),
      getHistory: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ChatGateway,
        { provide: ChatService, useValue: chatService },
        {
          provide: ConfigService,
          useValue: {
            get: jest.fn().mockReturnValue('http://localhost:5000'),
          },
        },
      ],
    }).compile();

    gateway = module.get<ChatGateway>(ChatGateway);

    // Mock the server
    gateway.server = {
      to: jest.fn().mockReturnThis(),
      emit: jest.fn(),
    } as any;
  });

  afterEach(() => jest.clearAllMocks());

  // ─── handleJoin ────────────────────────────────────────────
  describe('handleJoin', () => {
    it('should join the correct room', async () => {
      const client = {
        join: jest.fn(),
        emit: jest.fn(),
      } as any;

      chatService.getHistory.mockResolvedValue([mockMessage]);

      await gateway.handleJoin(client, {
        eventId: 'event-uuid-1',
        userId: 'user-uuid-1',
      });

      expect(client.join).toHaveBeenCalledWith('event:event-uuid-1');
    });

    it('should emit joined event to client', async () => {
      const client = {
        join: jest.fn(),
        emit: jest.fn(),
      } as any;

      chatService.getHistory.mockResolvedValue([]);

      await gateway.handleJoin(client, {
        eventId: 'event-uuid-1',
        userId: 'user-uuid-1',
      });

      expect(client.emit).toHaveBeenCalledWith('joined', {
        room: 'event:event-uuid-1',
      });
    });

    it('should send chat history to client', async () => {
      const client = {
        join: jest.fn(),
        emit: jest.fn(),
      } as any;

      chatService.getHistory.mockResolvedValue([mockMessage]);

      await gateway.handleJoin(client, {
        eventId: 'event-uuid-1',
        userId: 'user-uuid-1',
      });

      expect(chatService.getHistory).toHaveBeenCalledWith('event-uuid-1');
      expect(client.emit).toHaveBeenCalledWith('chat_history', [mockMessage]);
    });

    it('should reverse history before sending', async () => {
      const msg1 = { ...mockMessage, id: '1', content: 'First' };
      const msg2 = { ...mockMessage, id: '2', content: 'Second' };

      const client = {
        join: jest.fn(),
        emit: jest.fn(),
      } as any;

      chatService.getHistory.mockResolvedValue([msg2, msg1]);

      await gateway.handleJoin(client, {
        eventId: 'event-uuid-1',
        userId: 'user-uuid-1',
      });

      // getHistory returns desc order, reversed to asc
      expect(client.emit).toHaveBeenCalledWith('chat_history', [msg1, msg2]);
    });
  });

  // ─── handleMessage ─────────────────────────────────────────
  describe('handleMessage', () => {
    const messageBody = {
      eventId: 'event-uuid-1',
      userId: 'user-uuid-1',
      username: 'JohnDoe',
      content: 'Hello!',
    };

    it('should save and broadcast message when moderation passes', async () => {
      // Mock fetch for moderation - passes
      global.fetch = jest.fn().mockResolvedValue({
        json: () => Promise.resolve({ flagged: false, reason: null }),
      }) as any;

      chatService.saveMessage.mockResolvedValue(mockMessage);

      const client = { emit: jest.fn() } as any;

      await gateway.handleMessage(client, messageBody);

      expect(chatService.saveMessage).toHaveBeenCalledWith({
        eventId: 'event-uuid-1',
        userId: 'user-uuid-1',
        username: 'JohnDoe',
        content: 'Hello!',
      });
      expect(gateway.server.to).toHaveBeenCalledWith('event:event-uuid-1');
    });

    it('should block message when moderation flags it', async () => {
      global.fetch = jest.fn().mockResolvedValue({
        json: () =>
          Promise.resolve({ flagged: true, reason: 'Inappropriate content' }),
      }) as any;

      const client = { emit: jest.fn() } as any;

      await gateway.handleMessage(client, messageBody);

      expect(chatService.saveMessage).not.toHaveBeenCalled();
      expect(client.emit).toHaveBeenCalledWith('message_blocked', {
        reason: 'Inappropriate content',
      });
    });

    it('should block message when moderation returns result=ko', async () => {
      global.fetch = jest.fn().mockResolvedValue({
        json: () => Promise.resolve({ result: 'ko' }),
      }) as any;

      const client = { emit: jest.fn() } as any;

      await gateway.handleMessage(client, messageBody);

      expect(chatService.saveMessage).not.toHaveBeenCalled();
      expect(client.emit).toHaveBeenCalledWith('message_blocked', expect.any(Object));
    });

    it('should allow message when moderation service is down (graceful degradation)', async () => {
      global.fetch = jest.fn().mockRejectedValue(new Error('Connection refused')) as any;

      chatService.saveMessage.mockResolvedValue(mockMessage);

      const client = { emit: jest.fn() } as any;

      await gateway.handleMessage(client, messageBody);

      // Message should still be saved and broadcast
      expect(chatService.saveMessage).toHaveBeenCalled();
      expect(gateway.server.to).toHaveBeenCalledWith('event:event-uuid-1');
    });

    it('should use default reason when moderation provides no reason', async () => {
      global.fetch = jest.fn().mockResolvedValue({
        json: () => Promise.resolve({ flagged: true }),
      }) as any;

      const client = { emit: jest.fn() } as any;

      await gateway.handleMessage(client, messageBody);

      expect(client.emit).toHaveBeenCalledWith('message_blocked', {
        reason: 'Inappropriate content',
      });
    });
  });

  // ─── handleDisconnect ──────────────────────────────────────
  describe('handleDisconnect', () => {
    it('should handle client disconnect without errors', () => {
      const client = { id: 'socket-123' } as any;
      expect(() => gateway.handleDisconnect(client)).not.toThrow();
    });
  });
});
