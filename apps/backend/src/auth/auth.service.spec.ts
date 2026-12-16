import { jest } from '@jest/globals';
import { Test, TestingModule } from '@nestjs/testing';
import { AuthService } from './auth.service';
import { PrismaService } from '../prisma/prisma.service';
import { TokenService } from '../token/token.service';
import { SessionService } from '../session/session.service';

describe('AuthService', () => {
  let service: AuthService;
  const prismaService = {
    user: {
      findUnique: jest.fn(),
      create: jest.fn(),
      update: jest.fn(),
    },
  };
  const tokenService = {
    createSessionWithTokens: jest.fn(),
  };
  const sessionService = {
    revokeSession: jest.fn(),
    revokeAllSessions: jest.fn(),
  };

  beforeEach(async () => {
    jest.clearAllMocks();
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AuthService,
        { provide: PrismaService, useValue: prismaService },
        { provide: TokenService, useValue: tokenService },
        { provide: SessionService, useValue: sessionService },
      ],
    }).compile();

    service = module.get<AuthService>(AuthService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  it('creates new accounts as inactive without issuing a session', async () => {
    const user = {
      id: 'user-id',
      email: 'new@example.com',
      firstName: 'New',
      lastName: 'User',
      role: 'VIEWER',
    };
    prismaService.user.findUnique.mockResolvedValue(null);
    prismaService.user.create.mockResolvedValue(user);

    const result = await service.register({
      email: user.email,
      password: 'StrongP@ssw0rd',
      firstName: user.firstName,
      lastName: user.lastName,
    });

    expect(prismaService.user.create).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({
          email: user.email,
          isActive: false,
          passwordHash: expect.any(String),
        }),
      }),
    );
    expect(tokenService.createSessionWithTokens).not.toHaveBeenCalled();
    expect(result.message).toMatch(/needs to be activated/i);
    expect(result).not.toHaveProperty('accessToken');
    expect(result).not.toHaveProperty('refreshToken');
  });

  it('explains that inactive accounts need activation when logging in', async () => {
    jest.spyOn(service, 'validateUser').mockResolvedValue({
      isActive: false,
    } as Awaited<ReturnType<AuthService['validateUser']>>);

    await expect(
      service.login(
        { email: 'new@example.com', password: 'StrongP@ssw0rd' },
        { ipAddress: '127.0.0.1', userAgent: 'test' },
      ),
    ).rejects.toThrow(
      'Your account needs to be activated by an administrator before you can log in.',
    );
  });
});
