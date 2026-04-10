import { api } from '@/lib/api';
import { TokenStorage } from '@/lib/utils/storage';
import { createAsyncThunk } from '@reduxjs/toolkit';
import { LoginRequest } from '@/types/auth.types';

export const loginThunk = createAsyncThunk 
LoginRequest
{rejeectValue: String}
    (
    'auth/login',
    async (data: { email: string; password: string }, { rejectWithValue }) => {
        try {
            const response = await api.post('/auth/login', data);

            // Store access token
            TokenStorage.prototype.getAccessToken(response)
            return response.data; 

        } catch (err: any) {
            return rejectWithValue(err.response?.data?.message || 'Login failed');
        }
);