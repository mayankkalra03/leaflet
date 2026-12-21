'use client';

import { useState, useEffect } from 'react';

export interface AuthUser {
  id?: string;
  name: string;
  email: string;
}

// undefined = not yet fetched; null = confirmed unauthenticated
let cachedUser: AuthUser | null | undefined = undefined;
let inflightRequest: Promise<AuthUser | null> | null = null;
const listeners = new Set<() => void>();

function notifyListeners() {
  listeners.forEach((fn) => fn());
}

function fetchAuthUser(): Promise<AuthUser | null> {
  if (!inflightRequest) {
    const req: Promise<AuthUser | null> = fetch('/api/auth/me')
      .then((res) => (res.ok ? res.json() : { user: null }))
      .then((data): AuthUser | null => {
        const nextUser: AuthUser | null = data?.user ?? null;
        cachedUser = nextUser;
        return nextUser;
      })
      .catch((): AuthUser | null => {
        cachedUser = null;
        return null;
      })
      .finally(() => {
        inflightRequest = null;
        notifyListeners();
      });
    inflightRequest = req;
    return req;
  }
  return inflightRequest;
}

export function setCachedAuthUser(user: AuthUser | null) {
  cachedUser = user;
  inflightRequest = null;
  notifyListeners();
}

export function clearCachedAuthUser() {
  cachedUser = undefined;
  inflightRequest = null;
  notifyListeners();
}

export function useAuthUser() {
  const [, setTick] = useState(0);

  useEffect(() => {
    const onUpdate = () => setTick((t) => t + 1);
    listeners.add(onUpdate);

    if (cachedUser === undefined) {
      fetchAuthUser();
    }

    return () => {
      listeners.delete(onUpdate);
    };
  }, []);

  return {
    user: cachedUser ?? null,
    loading: cachedUser === undefined,
  };
}
