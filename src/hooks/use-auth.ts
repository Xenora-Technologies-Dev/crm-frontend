'use client';

import { useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { useAuthStore } from '@/store/auth.store';
import { usePermissionsStore } from '@/store/permissions.store';
import * as authService from '@/services/auth.service';
import type { CrmModule } from '@/types/permissions.types';

export function useAuth() {
  const router = useRouter();
  const { user, isAuthenticated, setAuth, clearAuth, refreshToken } = useAuthStore();

  const login = useCallback(
    async (email: string, password: string, rememberMe = false) => {
      const result = await authService.login({ email, password });
      setAuth(result.user, result.tokens, rememberMe);
      const perms = await authService.getPermissions();
      usePermissionsStore.getState().setPermissions(perms.modules as CrmModule[], perms.role);
      router.push('/dashboard');
    },
    [router, setAuth]
  );

  const logout = useCallback(async () => {
    if (refreshToken) {
      try {
        await authService.logout(refreshToken);
      } catch {
        /* ignore */
      }
    }
    clearAuth();
    usePermissionsStore.getState().clear();
    router.push('/login');
  }, [clearAuth, refreshToken, router]);

  return { user, isAuthenticated, login, logout };
}
