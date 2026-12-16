import { jest } from '@jest/globals';
import { Test, TestingModule } from '@nestjs/testing';
import { UserService } from './user.service';
import { PrismaService } from '../prisma/prisma.service';
import { ForbiddenException, NotFoundException } from '@nestjs/common';
import { UserRole } from '@prisma/client';

describe('UserService', () => {
  let service: UserService;
  let prisma: {
    user: {
      findUnique: jest.Mock;
      update: jest.Mock;
    };
  };

  beforeEach(async () => {
    prisma = {
      user: {
        findUnique: jest.fn(),
        update: jest.fn(),
      },
    };
    const module: TestingModule = await Test.createTestingModule({
      providers: [UserService, { provide: PrismaService, useValue: prisma }],
    }).compile();

    service = module.get<UserService>(UserService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  it('deactivates an eligible user without deleting the record', async () => {
    prisma.user.findUnique
      .mockResolvedValueOnce({ id: 'manager-1', role: UserRole.ADMIN })
      .mockResolvedValueOnce({
        id: 'clerk-1',
        role: UserRole.CLERK,
        isActive: true,
      });
    const updatedUser = { id: 'clerk-1', isActive: false };
    prisma.user.update.mockResolvedValue(updatedUser);

    await expect(
      service.updateStatus('clerk-1', false, 'manager-1'),
    ).resolves.toEqual(updatedUser);
    expect(prisma.user.update).toHaveBeenCalledWith(
      expect.objectContaining({
        where: { id: 'clerk-1' },
        data: { isActive: false },
      }),
    );
  });

  it('reactivates an eligible user', async () => {
    prisma.user.findUnique
      .mockResolvedValueOnce({ id: 'manager-1', role: UserRole.ADMIN })
      .mockResolvedValueOnce({
        id: 'clerk-1',
        role: UserRole.CLERK,
        isActive: false,
      });
    const updatedUser = { id: 'clerk-1', isActive: true };
    prisma.user.update.mockResolvedValue(updatedUser);

    await expect(
      service.updateStatus('clerk-1', true, 'manager-1'),
    ).resolves.toEqual(updatedUser);
    expect(prisma.user.update).toHaveBeenCalledWith(
      expect.objectContaining({
        where: { id: 'clerk-1' },
        data: { isActive: true },
      }),
    );
  });

  it('prevents a manager from changing an admin account status', async () => {
    prisma.user.findUnique
      .mockResolvedValueOnce({ id: 'manager-1', role: UserRole.MANAGER })
      .mockResolvedValueOnce({
        id: 'admin-1',
        role: UserRole.ADMIN,
        isActive: true,
      });

    await expect(
      service.updateStatus('admin-1', false, 'manager-1'),
    ).rejects.toBeInstanceOf(ForbiddenException);
    expect(prisma.user.update).not.toHaveBeenCalled();
  });

  it('prevents users from deactivating themselves', async () => {
    prisma.user.findUnique
      .mockResolvedValueOnce({ id: 'admin-1', role: UserRole.ADMIN })
      .mockResolvedValueOnce({
        id: 'admin-1',
        role: UserRole.ADMIN,
        isActive: true,
      });

    await expect(
      service.updateStatus('admin-1', false, 'admin-1'),
    ).rejects.toBeInstanceOf(ForbiddenException);
    expect(prisma.user.update).not.toHaveBeenCalled();
  });

  it('reports a missing target user when changing status', async () => {
    prisma.user.findUnique
      .mockResolvedValueOnce({ id: 'admin-1', role: UserRole.ADMIN })
      .mockResolvedValueOnce(null);

    await expect(
      service.updateStatus('missing', false, 'admin-1'),
    ).rejects.toBeInstanceOf(NotFoundException);
  });
});
