import { createSlice } from '@reduxjs/toolkit';
import { loadUserThunk, loginThunk, logoutThunk } from './authThunks';
import { User } from '@/types/auth.types';

const initialState = {
  user: null as User | null,
  accessToken: null as string | null,
  isAuthenticated: false,
  isLoading: false,
  error: null as string | null,
};
const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    // Synchronous reducers here
    errorState: (state, action) => {
      state.error = action.payload;
    },
    setUser: (state, action) => {
      state.user = action.payload;
      state.isAuthenticated = true;
    },
  },
  extraReducers: (builder) => {
    // Handle async actions here (e.g., login, logout)
    builder.addCase(loginThunk.pending, (state) => {
      state.isLoading = true;
      state.error = null;
    });
    builder.addCase(loginThunk.fulfilled, (state, action) => {
      state.isLoading = false;
      state.user = action.payload.user;
      state.accessToken = action.payload.accessToken;
      state.isAuthenticated = true;
    });
    builder.addCase(loginThunk.rejected, (state, action) => {
      state.isLoading = false;
      state.error = action.payload || 'Login failed';
    });

    // Load user thunk cases
    builder.addCase(loadUserThunk.pending, (state) => {
      state.isLoading = true;
      state.error = null;
    });
    builder.addCase(loadUserThunk.fulfilled, (state, action) => {
      state.isLoading = false;
      state.user = action.payload;
      state.isAuthenticated = true;
    });
    builder.addCase(loadUserThunk.rejected, (state, action) => {
      state.isLoading = false;
      state.error = action.payload || 'Failed to load user';
    });

    // Handle logout case (if needed)
    builder.addCase(logoutThunk.fulfilled, (state) => {
      state.user = null;
      state.accessToken = null;
      state.isAuthenticated = false;
    });
  },
});
export default authSlice.reducer;
