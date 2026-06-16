import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { User } from '../../shared/types';
import api from '@/lib/api';

interface AuthState {
  currentUser: User | null;
  token: string | null;
  login: (userId: string) => Promise<void>;
  logout: () => void;
  setUser: (user: User) => void;
}

const mockUser: User = {
  id: 'u001',
  name: '张三',
  email: 'zhangsan@company.com',
  role: 'employee',
  department: '技术部',
  managerId: 'u003',
  avatar: '',
};

if (!localStorage.getItem('userId')) {
  localStorage.setItem('userId', mockUser.id);
}
if (!localStorage.getItem('token')) {
  localStorage.setItem('token', 'mock-token-init');
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      currentUser: mockUser,
      token: 'mock-token-init',
      login: async (userId: string) => {
        const res = await api.auth.login(userId);
        localStorage.setItem('token', res.token);
        localStorage.setItem('userId', res.user.id);
        set({ currentUser: res.user, token: res.token });
      },
      logout: () => {
        localStorage.removeItem('token');
        localStorage.removeItem('userId');
        set({ currentUser: null, token: null });
      },
      setUser: (user: User) => {
        localStorage.setItem('userId', user.id);
        set({ currentUser: user });
      },
    }),
    {
      name: 'auth-storage',
    }
  )
);
