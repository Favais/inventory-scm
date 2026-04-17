'use client';
import { useMemo } from 'react';
import { AppStore, makeStore } from './store';
import { Provider } from 'react-redux';
export default function StoreProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const store = useMemo<AppStore>(() => makeStore(), []);

  return <Provider store={store}>{children}</Provider>;
}
