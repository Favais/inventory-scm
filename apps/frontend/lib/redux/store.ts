import { configureStore } from '@reduxjs/toolkit';
import authReducer from './features/auth/authSlice';

const makeStore = () => {
  return configureStore({
    reducer: {
      auth: authReducer,
    },
  });
};

export const store = makeStore();
export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
