'use client';

import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { useAppSelector } from '@/lib/redux/hooks';
import { TokenStorage } from '@/lib/utils/storage';
import api from '@/lib/api';
import { AxiosError } from 'axios';
import { formatDistanceToNow } from 'date-fns';
import {
  Bell,
  Check,
  KeyRound,
  Laptop,
  Monitor,
  Smartphone,
  Tablet,
  UserRound,
  X,
} from 'lucide-react';
import { FormEvent, useState, useSyncExternalStore } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';

type ChannelPreferences = {
  inApp: boolean;
  email: boolean;
};

type AlertType = 'lowStock' | 'outOfStock' | 'expiring' | 'purchaseOrders';

type NotificationPreferences = {
  alerts: Record<AlertType, ChannelPreferences>;
  minimumSeverity: 'low' | 'medium' | 'high';
};

type ActiveSession = {
  id: string;
  deviceName: string;
  deviceType: string;
  browser: string;
  os: string;
  ipAddress: string;
  lastActiveAt: string;
  createdAt: string;
  isCurrent: boolean;
};

const alertRows: { type: AlertType; title: string; description: string }[] = [
  {
    type: 'lowStock',
    title: 'Low stock',
    description: 'When an item falls below its reorder point.',
  },
  {
    type: 'outOfStock',
    title: 'Out of stock',
    description: 'When an item has no available stock.',
  },
  {
    type: 'expiring',
    title: 'Expiring items',
    description: 'When tracked inventory is approaching its expiry date.',
  },
  {
    type: 'purchaseOrders',
    title: 'Purchase order events',
    description: 'When purchase orders are submitted, approved, or received.',
  },
];

const subscribeToStorage = (onChange: () => void) => {
  window.addEventListener('storage', onChange);
  return () => window.removeEventListener('storage', onChange);
};

const getRememberMeSnapshot = () => TokenStorage.prototype.isRememberMe();
const getRememberMeServerSnapshot = () => false;

const errorMessage = (error: unknown, fallback: string) => {
  if (error instanceof AxiosError) {
    const message = error.response?.data?.message;
    if (typeof message === 'string') return message;
    if (Array.isArray(message)) return message.join(', ');
  }
  return error instanceof Error ? error.message : fallback;
};

const SettingsPage = () => {
  const user = useAppSelector((state) => state.auth.user);
  const queryClient = useQueryClient();
  const rememberMe = useSyncExternalStore(
    subscribeToStorage,
    getRememberMeSnapshot,
    getRememberMeServerSnapshot,
  );
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  const sessionsQuery = useQuery({
    queryKey: ['settings', 'sessions'],
    queryFn: async () => {
      const response = await api.get<ActiveSession[]>('/auth/sessions');
      return response.data;
    },
  });

  const preferencesQuery = useQuery({
    queryKey: ['settings', 'notification-preferences'],
    queryFn: async () => {
      const response = await api.get<NotificationPreferences>(
        '/notifications/preferences',
      );
      return response.data;
    },
  });

  const revokeSessionMutation = useMutation({
    mutationFn: (sessionId: string) => api.delete(`/auth/sessions/${sessionId}`),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ['settings', 'sessions'] });
      toast.success('Session revoked');
    },
    onError: (error) =>
      toast.error(errorMessage(error, 'Unable to revoke this session')),
  });

  const revokeOtherSessionsMutation = useMutation({
    mutationFn: () => api.post('/auth/sessions/revoke-others'),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ['settings', 'sessions'] });
      toast.success('Other sessions have been logged out');
    },
    onError: (error) =>
      toast.error(errorMessage(error, 'Unable to log out other sessions')),
  });

  const savePreferencesMutation = useMutation({
    mutationFn: async (preferences: NotificationPreferences) => {
      const response = await api.patch<NotificationPreferences>(
        '/notifications/preferences',
        { preferences },
      );
      return response.data;
    },
    onSuccess: (preferences) => {
      queryClient.setQueryData(
        ['settings', 'notification-preferences'],
        preferences,
      );
    },
    onError: (error) =>
      toast.error(errorMessage(error, 'Unable to save notification preferences')),
  });

  const changePasswordMutation = useMutation({
    mutationFn: () =>
      api.post('/auth/change-password', { currentPassword, newPassword }),
    onSuccess: () => {
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
      toast.success('Password changed successfully');
    },
    onError: (error) =>
      toast.error(errorMessage(error, 'Unable to change password')),
  });

  const handleChangePassword = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (newPassword !== confirmPassword) {
      toast.error('New passwords do not match');
      return;
    }
    changePasswordMutation.mutate();
  };

  const updateChannel = (
    type: AlertType,
    channel: keyof ChannelPreferences,
    checked: boolean,
  ) => {
    const preferences = preferencesQuery.data;
    if (!preferences) return;

    savePreferencesMutation.mutate({
      ...preferences,
      alerts: {
        ...preferences.alerts,
        [type]: { ...preferences.alerts[type], [channel]: checked },
      },
    });
  };

  const updateSeverity = (minimumSeverity: NotificationPreferences['minimumSeverity']) => {
    const preferences = preferencesQuery.data;
    if (!preferences) return;
    savePreferencesMutation.mutate({ ...preferences, minimumSeverity });
  };

  const initials = `${user?.firstName?.[0] ?? ''}${user?.lastName?.[0] ?? ''}`.toUpperCase();
  const sessions = sessionsQuery.data ?? [];
  const hasOtherSessions = sessions.some((session) => !session.isCurrent);

  return (
    <div className='flex h-full min-h-0 flex-col gap-6 overflow-y-auto p-4 md:flex-row md:gap-8 md:p-6'>
      <aside className='shrink-0 md:sticky md:top-0 md:h-fit md:w-56'>
        <h1 className='text-2xl font-semibold'>Settings</h1>
        <p className='mt-1 text-sm text-muted-foreground'>
          Manage your account and alerts.
        </p>
        <nav
          aria-label='Settings sections'
          className='mt-5 flex gap-2 overflow-x-auto md:flex-col'
        >
          <a
            href='#profile-account'
            className='flex shrink-0 items-center gap-2 rounded-md px-3 py-2 text-sm hover:bg-muted'
          >
            <UserRound className='size-4' />
            Profile &amp; Account
          </a>
          <a
            href='#notifications'
            className='flex shrink-0 items-center gap-2 rounded-md px-3 py-2 text-sm hover:bg-muted'
          >
            <Bell className='size-4' />
            Notifications
          </a>
        </nav>
      </aside>

      <main className='mx-auto flex w-full max-w-4xl flex-col gap-6 pb-8'>
        <section id='profile-account' className='scroll-mt-6 space-y-4'>
          <div>
            <h2 className='text-xl font-semibold'>Profile &amp; Account</h2>
            <p className='text-sm text-muted-foreground'>
              Your profile details, password, and signed-in devices.
            </p>
          </div>

          <Card>
            <CardHeader>
              <CardTitle>Profile</CardTitle>
              <CardDescription>
                Your email address is used to sign in and cannot be changed here.
              </CardDescription>
            </CardHeader>
            <CardContent className='space-y-5'>
              <div className='flex items-center gap-4'>
                <Avatar className='size-14'>
                  <AvatarFallback className='text-lg font-semibold'>
                    {initials || 'U'}
                  </AvatarFallback>
                </Avatar>
                <div>
                  <p className='font-medium'>
                    {[user?.firstName, user?.lastName].filter(Boolean).join(' ') ||
                      'Your account'}
                  </p>
                  <p className='text-sm text-muted-foreground'>Account profile</p>
                </div>
              </div>
              <div className='grid gap-4 sm:grid-cols-2'>
                <div className='space-y-2'>
                  <Label htmlFor='settings-name'>Name</Label>
                  <Input
                    id='settings-name'
                    value={
                      [user?.firstName, user?.lastName].filter(Boolean).join(' ') ||
                      ''
                    }
                    readOnly
                  />
                </div>
                <div className='space-y-2'>
                  <Label htmlFor='settings-email'>Email address</Label>
                  <Input
                    id='settings-email'
                    type='email'
                    value={user?.email ?? ''}
                    readOnly
                  />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className='flex items-center gap-2'>
                <KeyRound className='size-4' />
                Change password
              </CardTitle>
              <CardDescription>
                Choose a strong password you do not use elsewhere.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <form className='space-y-4' onSubmit={handleChangePassword}>
                <div className='grid gap-4 sm:grid-cols-2'>
                  <div className='space-y-2 sm:col-span-2'>
                    <Label htmlFor='current-password'>Current password</Label>
                    <Input
                      id='current-password'
                      type='password'
                      autoComplete='current-password'
                      required
                      value={currentPassword}
                      onChange={(event) => setCurrentPassword(event.target.value)}
                    />
                  </div>
                  <div className='space-y-2'>
                    <Label htmlFor='new-password'>New password</Label>
                    <Input
                      id='new-password'
                      type='password'
                      autoComplete='new-password'
                      minLength={8}
                      required
                      value={newPassword}
                      onChange={(event) => setNewPassword(event.target.value)}
                    />
                  </div>
                  <div className='space-y-2'>
                    <Label htmlFor='confirm-password'>Confirm new password</Label>
                    <Input
                      id='confirm-password'
                      type='password'
                      autoComplete='new-password'
                      minLength={8}
                      required
                      value={confirmPassword}
                      onChange={(event) => setConfirmPassword(event.target.value)}
                    />
                  </div>
                </div>
                <p className='text-xs text-muted-foreground'>
                  Use at least 8 characters, including an uppercase letter, a
                  lowercase letter, a number, and a special character.
                </p>
                <Button type='submit' disabled={changePasswordMutation.isPending}>
                  {changePasswordMutation.isPending
                    ? 'Updating password…'
                    : 'Update password'}
                </Button>
              </form>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <div className='flex flex-col justify-between gap-3 sm:flex-row sm:items-start'>
                <div>
                  <CardTitle>Active sessions</CardTitle>
                  <CardDescription>
                    Devices currently signed in to your account.
                  </CardDescription>
                </div>
                <Button
                  type='button'
                  variant='outline'
                  size='sm'
                  disabled={
                    !hasOtherSessions || revokeOtherSessionsMutation.isPending
                  }
                  onClick={() => {
                    if (
                      window.confirm(
                        'Log out all other devices? This device will stay signed in.',
                      )
                    ) {
                      revokeOtherSessionsMutation.mutate();
                    }
                  }}
                >
                  {revokeOtherSessionsMutation.isPending
                    ? 'Logging out…'
                    : 'Log out other devices'}
                </Button>
              </div>
            </CardHeader>
            <CardContent className='space-y-3'>
              {sessionsQuery.isLoading && (
                <p className='text-sm text-muted-foreground'>
                  Loading active sessions…
                </p>
              )}
              {sessionsQuery.isError && (
                <p role='alert' className='text-sm text-destructive'>
                  {errorMessage(sessionsQuery.error, 'Unable to load sessions.')}
                </p>
              )}
              {!sessionsQuery.isLoading &&
                !sessionsQuery.isError &&
                sessions.length === 0 && (
                  <p className='text-sm text-muted-foreground'>
                    No active sessions found.
                  </p>
                )}
              {sessions.map((session) => {
                const DeviceIcon =
                  session.deviceType === 'mobile'
                    ? Smartphone
                    : session.deviceType === 'tablet'
                      ? Tablet
                      : Monitor;
                return (
                  <div
                    key={session.id}
                    className='flex flex-col justify-between gap-3 rounded-lg border p-4 sm:flex-row sm:items-center'
                  >
                    <div className='flex min-w-0 items-start gap-3'>
                      <DeviceIcon className='mt-0.5 size-5 shrink-0 text-muted-foreground' />
                      <div className='min-w-0'>
                        <div className='flex flex-wrap items-center gap-2'>
                          <p className='font-medium'>
                            {session.deviceName || session.os || 'Unknown device'}
                          </p>
                          {session.isCurrent && (
                            <span className='rounded-full bg-primary/10 px-2 py-0.5 text-xs text-primary'>
                              This device
                            </span>
                          )}
                        </div>
                        <p className='text-sm text-muted-foreground'>
                          {[session.browser, session.os]
                            .filter(Boolean)
                            .join(' · ') || 'Unknown browser'}
                        </p>
                        <p className='text-xs text-muted-foreground'>
                          Last active{' '}
                          {formatDistanceToNow(new Date(session.lastActiveAt), {
                            addSuffix: true,
                          })}
                        </p>
                      </div>
                    </div>
                    {session.isCurrent ? (
                      <span className='flex items-center gap-1 text-sm text-muted-foreground'>
                        <Check className='size-4' />
                        Current
                      </span>
                    ) : (
                      <Button
                        type='button'
                        variant='ghost'
                        size='sm'
                        disabled={revokeSessionMutation.isPending}
                        onClick={() => revokeSessionMutation.mutate(session.id)}
                        aria-label={`Revoke ${session.deviceName} session`}
                      >
                        <X className='size-4' />
                        Revoke
                      </Button>
                    )}
                  </div>
                );
              })}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Remember me</CardTitle>
              <CardDescription>
                Whether this browser keeps you signed in after it is closed.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className='flex items-start gap-3'>
                <Laptop className='mt-0.5 size-5 text-muted-foreground' />
                <div>
                  <p className='font-medium'>
                    {rememberMe ? 'Enabled for this browser' : 'Not enabled'}
                  </p>
                  <p className='text-sm text-muted-foreground'>
                    {rememberMe
                      ? 'Your sign-in is stored in this browser’s persistent storage.'
                      : 'Your sign-in is stored for this browser session only.'}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </section>

        <section id='notifications' className='scroll-mt-6 space-y-4'>
          <div>
            <h2 className='text-xl font-semibold'>Notifications &amp; Alerts</h2>
            <p className='text-sm text-muted-foreground'>
              Choose which inventory and order events should reach you.
            </p>
          </div>

          <Card>
            <CardHeader>
              <CardTitle>Notification preferences</CardTitle>
              <CardDescription>
                Select delivery channels for each alert type.
              </CardDescription>
            </CardHeader>
            <CardContent className='space-y-5'>
              {preferencesQuery.isLoading && (
                <p className='text-sm text-muted-foreground'>
                  Loading preferences…
                </p>
              )}
              {preferencesQuery.isError && (
                <p role='alert' className='text-sm text-destructive'>
                  {errorMessage(
                    preferencesQuery.error,
                    'Unable to load notification preferences.',
                  )}
                </p>
              )}
              {preferencesQuery.data && (
                <>
                  <div className='grid grid-cols-[minmax(0,1fr)_5rem_5rem] items-center gap-3 border-b pb-3 text-xs font-medium text-muted-foreground sm:grid-cols-[minmax(0,1fr)_6rem_6rem]'>
                    <span>Alert type</span>
                    <span className='text-center'>In-app</span>
                    <span className='text-center'>Email</span>
                  </div>
                  {alertRows.map((row) => (
                    <div
                      key={row.type}
                      className='grid grid-cols-[minmax(0,1fr)_5rem_5rem] items-center gap-3 border-b pb-4 last:border-0 last:pb-0 sm:grid-cols-[minmax(0,1fr)_6rem_6rem]'
                    >
                      <div>
                        <p className='font-medium'>{row.title}</p>
                        <p className='text-sm text-muted-foreground'>
                          {row.description}
                        </p>
                      </div>
                      <div className='flex justify-center'>
                        <Switch
                          checked={
                            preferencesQuery.data.alerts[row.type].inApp
                          }
                          disabled={savePreferencesMutation.isPending}
                          onCheckedChange={(checked) =>
                            updateChannel(row.type, 'inApp', checked)
                          }
                          aria-label={`${row.title} in-app notifications`}
                        />
                      </div>
                      <div className='flex justify-center'>
                        <Switch
                          checked={preferencesQuery.data.alerts[row.type].email}
                          disabled={savePreferencesMutation.isPending}
                          onCheckedChange={(checked) =>
                            updateChannel(row.type, 'email', checked)
                          }
                          aria-label={`${row.title} email notifications`}
                        />
                      </div>
                    </div>
                  ))}
                  <div className='flex flex-col gap-3 border-t pt-5 sm:flex-row sm:items-center sm:justify-between'>
                    <div>
                      <p className='font-medium'>Minimum severity</p>
                      <p className='text-sm text-muted-foreground'>
                        Ignore alerts below this severity.
                      </p>
                    </div>
                    <select
                      aria-label='Minimum severity to notify'
                      className='h-9 rounded-md border border-input bg-background px-3 text-sm'
                      value={preferencesQuery.data.minimumSeverity}
                      disabled={savePreferencesMutation.isPending}
                      onChange={(event) =>
                        updateSeverity(
                          event.target.value as NotificationPreferences['minimumSeverity'],
                        )
                      }
                    >
                      <option value='low'>All severities</option>
                      <option value='medium'>Medium and above</option>
                      <option value='high'>High only</option>
                    </select>
                  </div>
                  <p aria-live='polite' className='text-xs text-muted-foreground'>
                    {savePreferencesMutation.isPending
                      ? 'Saving preferences…'
                      : 'Preferences are saved automatically.'}
                  </p>
                </>
              )}
            </CardContent>
          </Card>
        </section>
      </main>
    </div>
  );
};

export default SettingsPage;
