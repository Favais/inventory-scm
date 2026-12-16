import { jest } from '@jest/globals';
import { Test, TestingModule } from '@nestjs/testing';
import { UserController } from './user.controller';
import { UserService } from './user.service';
import { UserRole } from '@prisma/client';

describe('UserController', () => {
  let controller: UserController;
  let userService: {
    findAll: jest.Mock;
    findOne: jest.Mock;
    changeRole: jest.Mock;
    updateStatus: jest.Mock;
    getRoleCapabilities: jest.Mock;
    remove: jest.Mock;
    create: jest.Mock;
  };

  beforeEach(async () => {
    userService = {
      findAll: jest.fn(),
      findOne: jest.fn(),
      changeRole: jest.fn(),
      updateStatus: jest.fn(),
      getRoleCapabilities: jest.fn(),
      remove: jest.fn(),
      create: jest.fn(),
    };
    const module: TestingModule = await Test.createTestingModule({
      controllers: [UserController],
      providers: [{ provide: UserService, useValue: userService }],
    }).compile();

    controller = module.get<UserController>(UserController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  it('passes status updates to the user service with the acting user id', () => {
    const target = { id: 'target-1', isActive: false };
    userService.updateStatus.mockReturnValue(target);

    expect(
      controller.updateStatus(
        'target-1',
        { isActive: false },
        { id: 'admin-1', role: UserRole.ADMIN },
      ),
    ).toEqual(target);
    expect(userService.updateStatus).toHaveBeenCalledWith(
      'target-1',
      false,
      'admin-1',
    );
  });
});
