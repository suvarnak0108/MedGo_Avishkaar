import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { LanguageCode, UserProfile, UserRole } from '@/types';
import { DEMO_USERS } from '@/lib/demoData';
import i18n from '@/lib/i18n';

interface AuthState {
  user: UserProfile | null;
  role: UserRole | null;
  isAuthenticated: boolean;
  language: LanguageCode;
  highContrast: boolean;
  largeText: boolean;
  isDemoMode: boolean;

  loginDemoUser: (role: UserRole) => void;
  registerCustomUser: (fullName: string, email: string, role: UserRole) => UserProfile;
  loginWithCredentials: (email: string) => UserProfile;
  setUser: (user: UserProfile | null) => void;
  setLanguage: (lang: LanguageCode) => void;
  toggleHighContrast: () => void;
  toggleLargeText: () => void;
  logout: () => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      user: DEMO_USERS.patient, // Default to demo patient for instant frictionless evaluation!
      role: 'patient',
      isAuthenticated: true,
      language: (localStorage.getItem('medgo_language') as LanguageCode) || 'en',
      highContrast: false,
      largeText: false,
      isDemoMode: true,

      loginDemoUser: (role: UserRole) => {
        const demoUser = DEMO_USERS[role] || DEMO_USERS.patient;
        set({
          user: demoUser,
          role: demoUser.role,
          isAuthenticated: true,
          isDemoMode: true
        });
      },

      registerCustomUser: (fullName: string, email: string, role: UserRole) => {
        const now = new Date().toISOString();
        const newUser: UserProfile = {
          id: `user-${Date.now()}`,
          full_name: fullName.trim(),
          email: email.trim().toLowerCase(),
          phone: '',
          role: role,
          language_preference: get().language,
          created_at: now,
          updated_at: now
        };
        set({
          user: newUser,
          role: role,
          isAuthenticated: true,
          isDemoMode: false
        });
        return newUser;
      },

      loginWithCredentials: (email: string) => {
        const currentUser = get().user;
        const cleanEmail = email.trim().toLowerCase();
        if (currentUser && currentUser.email?.toLowerCase() === cleanEmail) {
          set({
            isAuthenticated: true,
            role: currentUser.role,
            isDemoMode: false
          });
          return currentUser;
        }

        const nameFromEmail = cleanEmail.split('@')[0].replace(/[._]/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase());
        const now = new Date().toISOString();
        const user: UserProfile = {
          id: `user-${Date.now()}`,
          full_name: nameFromEmail || 'Patient',
          email: cleanEmail,
          phone: '',
          role: 'patient',
          language_preference: get().language,
          created_at: now,
          updated_at: now
        };
        set({
          user,
          role: 'patient',
          isAuthenticated: true,
          isDemoMode: false
        });
        return user;
      },

      setUser: (user) => {
        set({
          user,
          role: user?.role || null,
          isAuthenticated: Boolean(user),
          isDemoMode: false
        });
      },

      setLanguage: (lang: LanguageCode) => {
        i18n.changeLanguage(lang);
        localStorage.setItem('medgo_language', lang);
        set({ language: lang });
      },

      toggleHighContrast: () => {
        const next = !get().highContrast;
        if (next) {
          document.documentElement.classList.add('high-contrast');
        } else {
          document.documentElement.classList.remove('high-contrast');
        }
        set({ highContrast: next });
      },

      toggleLargeText: () => {
        const next = !get().largeText;
        if (next) {
          document.documentElement.classList.add('text-lg-mode');
        } else {
          document.documentElement.classList.remove('text-lg-mode');
        }
        set({ largeText: next });
      },

      logout: () => {
        set({
          user: null,
          role: null,
          isAuthenticated: false
        });
      }
    }),
    {
      name: 'medgo_auth_storage'
    }
  )
);
