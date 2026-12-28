import { create } from 'zustand';

export type AdminSectionKey =
  | 'overview'
  | 'assets'
  | 'holdings'
  | 'orders'
  | 'yields'
  | 'users'
  | 'wallet'
  | 'operators'
  | 'audit';

export type AdminThemeMode = 'dark' | 'light';

const VALID_SECTIONS: readonly AdminSectionKey[] = [
  'overview',
  'assets',
  'holdings',
  'orders',
  'yields',
  'users',
  'wallet',
  'operators',
  'audit',
];

function readInitialSection(): AdminSectionKey {
  if (typeof window === 'undefined') {
    return 'overview';
  }
  const rawHash = window.location.hash.replace(/^#\/?/, '').trim();
  if (VALID_SECTIONS.includes(rawHash as AdminSectionKey)) {
    return rawHash as AdminSectionKey;
  }
  return 'overview';
}

function readInitialTheme(): AdminThemeMode {
  if (typeof window === 'undefined') {
    return 'dark';
  }
  const stored = window.localStorage.getItem('agrochord-admin-theme');
  return stored === 'light' ? 'light' : 'dark';
}

interface AdminUiState {
  activeSection: AdminSectionKey;
  themeMode: AdminThemeMode;
  mobileNavOpen: boolean;
  mobileRailOpen: boolean;
  globalSearch: string;
  setActiveSection: (section: AdminSectionKey) => void;
  toggleTheme: () => void;
  setMobileNavOpen: (open: boolean) => void;
  setMobileRailOpen: (open: boolean) => void;
  setGlobalSearch: (query: string) => void;
}

export const useAdminUiStore = create<AdminUiState>((set) => ({
  activeSection: readInitialSection(),
  themeMode: readInitialTheme(),
  mobileNavOpen: false,
  mobileRailOpen: false,
  globalSearch: '',
  setActiveSection: (section) => {
    if (typeof window !== 'undefined') {
      window.location.hash = `#/${section}`;
    }
    set({ activeSection: section, mobileNavOpen: false });
  },
  toggleTheme: () =>
    set((state) => {
      const nextTheme: AdminThemeMode =
        state.themeMode === 'dark' ? 'light' : 'dark';
      if (typeof window !== 'undefined') {
        document.documentElement.setAttribute('data-theme', nextTheme);
        window.localStorage.setItem('agrochord-admin-theme', nextTheme);
      }
      return { themeMode: nextTheme };
    }),
  setMobileNavOpen: (open) => set({ mobileNavOpen: open }),
  setMobileRailOpen: (open) => set({ mobileRailOpen: open }),
  setGlobalSearch: (query) => set({ globalSearch: query }),
}));
