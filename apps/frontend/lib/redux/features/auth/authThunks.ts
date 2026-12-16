import { TokenStorage } from '@/lib/utils/storage';
import { createAsyncThunk } from '@reduxjs/toolkit';
import {
  LoginRequest,
  LoginResponse,
  LoadUserResponse,
} from '@/types/auth.types';
import { AxiosError } from 'axios';
import api from '@/lib/api';
import { toast } from 'sonner';

export const loginThunk = createAsyncThunk<
  LoginResponse,
  LoginRequest,
  { rejectValue: string }
>('auth/login', async (data, { rejectWithValue }) => {
  try {
    const response = await api.post('/auth/login', data);

    // Store access token
    TokenStorage.prototype.setTokens(
      response.data.accessToken,
      data.rememberMe,
    );
    return response.data;
  } catch (error) {
    const responseMessage = (error as AxiosError<{ message?: string | string[] }>)
      .response?.data?.message;
    const message = Array.isArray(responseMessage)
      ? responseMessage.join(', ')
      : responseMessage || (error as Error).message || 'Login failed';

    toast.error('Login failed', {
      description: message,
    });
    return rejectWithValue(message);
  }
});

export const logoutThunk = createAsyncThunk(
  'auth/logout',
  async (_, { rejectWithValue }) => {
    try {
      await api.post('/auth/logout');
      TokenStorage.prototype.clearTokens();
    } catch (error) {
      console.error('Logout failed:', error);
      rejectWithValue('Logout failed');
    }
  },
);

export const loadUserThunk = createAsyncThunk<LoadUserResponse>(
  'auth/loadUser',
  async (_, { rejectWithValue }) => {
    try {
      const accessToken = TokenStorage.prototype.getAccessToken();

      if (!accessToken) {
        return rejectWithValue('No token found');
      }
      const response = await api.get('/auth/me', { withCredentials: true });

      return response.data;
    } catch (error) {
      return rejectWithValue(
        (error as AxiosError).message || 'Failed to load user',
      );
    }
  },
);
