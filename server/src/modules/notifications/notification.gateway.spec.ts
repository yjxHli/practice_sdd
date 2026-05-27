import { describe, it, expect, beforeEach } from '@jest/globals';
import { Test, TestingModule } from '@nestjs/testing';
import { JwtService } from '@nestjs/jwt';
import { NotificationGateway } from './notification.gateway';

describe('NotificationGateway', () => {
  let gateway: NotificationGateway;
  let jwtService: JwtService;
  let mockServer: { to: jest.Mock; emit?: jest.Mock };

  beforeEach(async () => {
    mockServer = {
      to: jest.fn().mockReturnThis(),
      emit: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        NotificationGateway,
        {
          provide: JwtService,
          useValue: {
            verify: jest.fn(),
          },
        },
      ],
    }).compile();

    gateway = module.get<NotificationGateway>(NotificationGateway);
    jwtService = module.get<JwtService>(JwtService);
    gateway.server = mockServer as any;
  });

  describe('handleConnection', () => {
    it('should verify token and join user room', () => {
      const join = jest.fn();
      const disconnect = jest.fn();
      const client = {
        handshake: {
          auth: { token: 'valid-token' },
          headers: {},
        },
        join,
        disconnect,
      } as any;

      (jwtService.verify as jest.Mock).mockReturnValue({ sub: 'user-123' });

      gateway.handleConnection(client);

      expect(jwtService.verify).toHaveBeenCalledWith('valid-token');
      expect(join).toHaveBeenCalledWith('user:user-123');
      expect(disconnect).not.toHaveBeenCalled();
    });

    it('should verify token from authorization header', () => {
      const join = jest.fn();
      const disconnect = jest.fn();
      const client = {
        handshake: {
          auth: {},
          headers: { authorization: 'Bearer header-token' },
        },
        join,
        disconnect,
      } as any;

      (jwtService.verify as jest.Mock).mockReturnValue({ sub: 'user-456' });

      gateway.handleConnection(client);

      expect(jwtService.verify).toHaveBeenCalledWith('header-token');
      expect(join).toHaveBeenCalledWith('user:user-456');
    });

    it('should disconnect when no token provided', () => {
      const disconnect = jest.fn();
      const client = {
        handshake: {
          auth: {},
          headers: {},
        },
        join: jest.fn(),
        disconnect,
      } as any;

      gateway.handleConnection(client);

      expect(disconnect).toHaveBeenCalled();
      expect(jwtService.verify).not.toHaveBeenCalled();
    });

    it('should disconnect when token is invalid', () => {
      const disconnect = jest.fn();
      const client = {
        handshake: {
          auth: { token: 'invalid-token' },
          headers: {},
        },
        join: jest.fn(),
        disconnect,
      } as any;

      (jwtService.verify as jest.Mock).mockImplementation(() => {
        throw new Error('Invalid token');
      });

      gateway.handleConnection(client);

      expect(disconnect).toHaveBeenCalled();
    });
  });

  describe('sendNotification', () => {
    it('should emit notification to user room', () => {
      const notification = { type: 'JOB', title: 'New job', content: 'A new job was posted' };

      gateway.sendNotification('user-789', notification);

      expect(mockServer.to).toHaveBeenCalledWith('user:user-789');
      expect(mockServer.emit).toHaveBeenCalledWith('notification', notification);
    });
  });
});
