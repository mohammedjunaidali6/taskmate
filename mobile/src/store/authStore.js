import { create } from 'zustand';
import { authService } from '../services/authService';
import { tokenStorage } from '../services/tokenStorage';
import { useTaskStore } from './taskStore';

export const useAuthStore = create((set, get) => ({
  user: null,
  token: null,
  isReady: false,
  isInitializing: false,
  isSubmitting: false,

  initialize: async () => {
    if (get().isReady || get().isInitializing) return;
    set({ isInitializing: true });

    try {
      const [token, cachedUserValue] = await Promise.all([
        tokenStorage.getToken(),
        tokenStorage.getUser()
      ]);

      if (!token) {
        set({ user: null, token: null });
        return;
      }

      let cachedUser = null;
      try {
        cachedUser = cachedUserValue ? JSON.parse(cachedUserValue) : null;
      } catch {
        cachedUser = null;
      }

      try {
        const user = await authService.getCurrentUser();
        await tokenStorage.saveSession(token, user);
        set({ user, token });
      } catch (error) {
        if (error.response?.status === 401 || !cachedUser) {
          await tokenStorage.clearSession();
          set({ user: null, token: null });
        } else {
          set({ user: cachedUser, token });
        }
      }
    } catch {
      set({ user: null, token: null });
    } finally {
      set({ isReady: true, isInitializing: false });
    }
  },

  login: async (credentials) => {
    set({ isSubmitting: true });
    try {
      const session = await authService.login(credentials);
      await tokenStorage.saveSession(session.token, session.user);
      set({ user: session.user, token: session.token });
      return session.user;
    } finally {
      set({ isSubmitting: false });
    }
  },

  register: async (payload) => {
    set({ isSubmitting: true });
    try {
      const session = await authService.register(payload);
      await tokenStorage.saveSession(session.token, session.user);
      set({ user: session.user, token: session.token });
      return session.user;
    } finally {
      set({ isSubmitting: false });
    }
  },

  logout: async () => {
    try {
      await tokenStorage.clearSession();
    } finally {
      useTaskStore.getState().reset();
      set({ user: null, token: null });
    }
  }
}));
