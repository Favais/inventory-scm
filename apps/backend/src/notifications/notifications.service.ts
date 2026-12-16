import { BadRequestException, Injectable } from '@nestjs/common';
import { CreateNotificationDto } from './dto/create-notification.dto.js';
import { UpdateNotificationDto } from './dto/update-notification.dto.js';
import { PrismaService } from '../prisma/prisma.service.js';
import { Prisma, UserRole } from '@prisma/client';

const ALERT_TYPES = [
  'lowStock',
  'outOfStock',
  'expiring',
  'purchaseOrders',
] as const;
const SEVERITIES = ['low', 'medium', 'high'] as const;

type AlertType = (typeof ALERT_TYPES)[number];
type Severity = (typeof SEVERITIES)[number];
type ChannelPreferences = Prisma.InputJsonObject & {
  inApp: boolean;
  email: boolean;
};
export type NotificationPreferences = Prisma.InputJsonObject & {
  alerts: Prisma.InputJsonObject & Record<AlertType, ChannelPreferences>;
  minimumSeverity: Severity;
};

const DEFAULT_PREFERENCES: NotificationPreferences = {
  alerts: {
    lowStock: { inApp: true, email: false },
    outOfStock: { inApp: true, email: false },
    expiring: { inApp: true, email: false },
    purchaseOrders: { inApp: true, email: false },
  },
  minimumSeverity: 'medium',
};

const isNotificationPreferences = (
  value: unknown,
): value is NotificationPreferences => {
  if (!value || typeof value !== 'object') return false;
  const preferences = value as Record<string, unknown>;
  const alerts = preferences.alerts;

  if (
    !alerts ||
    typeof alerts !== 'object' ||
    !SEVERITIES.includes(
      preferences.minimumSeverity as (typeof SEVERITIES)[number],
    )
  ) {
    return false;
  }

  const alertPreferences = alerts as Record<string, unknown>;
  return ALERT_TYPES.every((type) => {
    const channels = alertPreferences[type];
    return (
      !!channels &&
      typeof channels === 'object' &&
      typeof (channels as Record<string, unknown>).inApp === 'boolean' &&
      typeof (channels as Record<string, unknown>).email === 'boolean'
    );
  });
};

@Injectable()
export class NotificationsService {
  constructor(private prisma: PrismaService) {}

  async getPreferences(userId: string): Promise<NotificationPreferences> {
    const user = await this.prisma.user.findUniqueOrThrow({
      where: { id: userId },
      select: { notificationPreferences: true },
    });
    const preferences: unknown = user.notificationPreferences;
    return isNotificationPreferences(preferences)
      ? preferences
      : DEFAULT_PREFERENCES;
  }

  async updatePreferences(
    userId: string,
    preferences: unknown,
  ): Promise<NotificationPreferences> {
    if (!isNotificationPreferences(preferences)) {
      throw new BadRequestException('Invalid notification preferences');
    }

    await this.prisma.user.update({
      where: { id: userId },
      data: {
        notificationPreferences: preferences,
      },
    });
    return preferences;
  }

  async notifyUser(
    createNotificationDto: CreateNotificationDto,
    userId: string,
  ) {
    const notification = await this.prisma.notification.create({
      data: {
        ...createNotificationDto,
        userId,
      },
    });

    return notification;
  }

  async notifyRoles(
    roles: UserRole[],
    createNotificationDto: CreateNotificationDto,
  ) {
    const users = await this.prisma.user.findMany({
      where: {
        role: { in: roles },
        isActive: true,
      },
    });

    for (const user of users) {
      await this.notifyUser(createNotificationDto, user.id);
    }
  }

  findForUser(userId: string) {
    return this.prisma.notification.findMany({
      where: { userId, isRead: false },
      orderBy: { createdAt: 'desc' },
      take: 20,
    });
  }

  async unreadCount(userId: string) {
    const count = await this.prisma.notification.count({
      where: { userId, isRead: false },
    });
    return { count };
  }

  markRead(userId: string, id: string) {
    return this.prisma.notification.updateMany({
      where: { id, userId },
      data: { isRead: true },
    });
  }

  markAllRead(userId: string) {
    return this.prisma.notification.updateMany({
      where: { userId, isRead: false },
      data: { isRead: true },
    });
  }

  findAll() {
    return `This action returns all notifications`;
  }

  findOne(id: number) {
    return `This action returns a #${id} notification`;
  }

  update(id: number, updateNotificationDto: UpdateNotificationDto) {
    return `This action updates a #${id} notification`;
  }

  remove(id: number) {
    return `This action removes a #${id} notification`;
  }
}
