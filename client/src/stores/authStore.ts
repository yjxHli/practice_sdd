import { create } from 'zustand';
import { authApi } from '@/services/auth';
import { UserRole } from '@/types';
import type { User } from '@/types';

interface AuthState {
  user: User | null;
  token: string | null;
  loading: boolean;
  isAuthenticated: boolean;
  isCandidate: boolean;
  isHr: boolean;
  isAdmin: boolean;
  setAuth(token: string, user: User): void;
  login(data: { phone: string; password: string }): Promise<void>;
  register(data: { phone: string; password: string; name?: string; role: 'CANDIDATE' | 'HR' }): Promise<void>;
  logout(): void;
  fetchProfile(): Promise<void>;
  updateUser(user: Partial<User>): void;
}

const initialToken = localStorage.getItem('auth_token');

export const useAuthStore = create<AuthState>((set, get) => ({
  user: null,
  token: initialToken,
  loading: false,
  isAuthenticated: !!initialToken,
  isCandidate: false,
  isHr: false,
  isAdmin: false,

  setAuth: (token, user) => {
    localStorage.setItem('auth_token', token);
    set({
      user,
      token,
      isAuthenticated: true,
      isCandidate: user.role === UserRole.CANDIDATE,
      isHr: user.role === UserRole.HR,
      isAdmin: user.role === UserRole.ADMIN,
    });
  },

  login: async (data) => {
    set({ loading: true });
    try {
      const res = await authApi.login(data);
      const { user, token: newToken } = res.data;
      localStorage.setItem('auth_token', newToken);
      set({
        user,
        token: newToken,
        isAuthenticated: true,
        isCandidate: user.role === UserRole.CANDIDATE,
        isHr: user.role === UserRole.HR,
        isAdmin: user.role === UserRole.ADMIN,
        loading: false,
      });
    } catch {
      set({ loading: false });
      throw new Error('登录失败');
    }
  },

  register: async (data) => {
    set({ loading: true });
    try {
      const res = await authApi.register(data);
      const { user, token: newToken } = res.data;
      localStorage.setItem('auth_token', newToken);
      set({
        user,
        token: newToken,
        isAuthenticated: true,
        isCandidate: user.role === UserRole.CANDIDATE,
        isHr: user.role === UserRole.HR,
        isAdmin: user.role === UserRole.ADMIN,
        loading: false,
      });
    } catch {
      set({ loading: false });
      throw new Error('注册失败');
    }
  },

  logout: () => {
    localStorage.removeItem('auth_token');
    set({
      user: null,
      token: null,
      isAuthenticated: false,
      isCandidate: false,
      isHr: false,
      isAdmin: false,
    });
  },

  fetchProfile: async () => {
    set({ loading: true });
    try {
      const res = await authApi.getProfile();
      const user = res.data;
      set({
        user,
        isAuthenticated: true,
        isCandidate: user.role === UserRole.CANDIDATE,
        isHr: user.role === UserRole.HR,
        isAdmin: user.role === UserRole.ADMIN,
        loading: false,
      });
    } catch {
      set({ loading: false });
      get().logout();
    }
  },

  updateUser: (partial) => {
    const currentUser = get().user;
    if (currentUser) {
      const updated = { ...currentUser, ...partial };
      set({
        user: updated,
        isCandidate: updated.role === UserRole.CANDIDATE,
        isHr: updated.role === UserRole.HR,
        isAdmin: updated.role === UserRole.ADMIN,
      });
    }
  },
}));
