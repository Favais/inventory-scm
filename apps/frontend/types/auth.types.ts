import { loginSchema } from '@/schemas';
import z from 'zod';

export type LoginRequest = z.infer<typeof loginSchema>;
