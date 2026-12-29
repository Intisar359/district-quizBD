import { z } from 'zod';
import { getAxios } from '@/config/axios-config';
import { AuthApi } from '../API/AuthApi';

export const registerSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, 'Name must be at least 2 characters')
    .max(30, 'Name must be at most 30 characters'),
  email: z.string().trim().email('Enter a valid email address'),
  password: z
    .string()
    .min(8, 'Password must be at least 8 characters')
    .max(64, 'Password must be at most 64 characters'),
});

export const loginSchema = z.object({
  email: z.string().trim().email('Enter a valid email address'),
  password: z
    .string()
    .min(8, 'Password must be at least 8 characters')
    .max(64, 'Password must be at most 64 characters'),
});

const registerResponseSchema = z.object({
  id: z.string().uuid(),
  name: z.string(),
  email: z.string().email(),
});

const loginResponseSchema = z.object({
  access_token: z.string().min(1),
});

export type RegisterInput = z.infer<typeof registerSchema>;
export type LoginInput = z.infer<typeof loginSchema>;
export type RegisterResponse = z.infer<typeof registerResponseSchema>;
export type LoginResponse = z.infer<typeof loginResponseSchema>;

export const AuthServices = {
  async register(input: RegisterInput): Promise<RegisterResponse> {
    const valid = registerSchema.parse(input);
    const res = await getAxios(false).post(AuthApi.REGISTER, valid);
    return registerResponseSchema.parse(res.data);
  },

  async login(input: LoginInput): Promise<LoginResponse> {
    const valid = loginSchema.parse(input);
    const res = await getAxios(false).post(AuthApi.LOGIN, valid);
    return loginResponseSchema.parse(res.data);
  },
};