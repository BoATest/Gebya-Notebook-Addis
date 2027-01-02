import { create } from 'zustand';
import { usePermissionsStore } from './permissionsStore';
import { resolvePermissions } from '../utils/permissions';
import { markSessionActive, clearSession, purgeLegacyAuthToken } from '../utils/syncEngine';
import { getCurrentUser, ensureFreshToken, logoutSession } from '../utils/authClient';
import { setBusinesses, getBusinesses } from '../db';
import { setApiBusinessIdGetter } from '../utils/apiFetch';

export const useAuthStore = create((set, get) => ({
  user: null,
  checked: false,
  role: null,
  permissions: null,
  businesses: [],
  currentBusinessId: null,
  hasPassword: false,
  isPlatformAdmin: false,

  setUser: (user) => set({ user, checked: true }),

  setCurrentBusiness: (businessId) => set({ currentBusinessId: businessId }),

  init: async () => {
    // Remove any pre-cookie bearer JWT left in IndexedDB by older builds.
    await purgeLegacyAuthToken();

    let data;
    try {
      // The httpOnly cookie is the only session credential; /me validates it.
      data = await getCurrentUser();
    } catch {
      try {
        // Cookie may be stale; one refresh attempt rotates it.
        await ensureFreshToken();
        data = await getCurrentUser();
      } catch {
        try {
          const cached = await getBusinesses();
          if (cached?.list?.length) {
            set({
              user: false, checked: true, role: null, permissions: null,
              businesses: cached.list,
              currentBusinessId: cached.list[0].business_id,
              hasPassword: false,
              isPlatformAdmin: false,
            });
            return;
          }
        } catch { /* non-critical */ }
        await clearSession();
        usePermissionsStore.getState().resetPermissions();
        set({ user: false, checked: true, role: null, permissions: null, businesses: [], currentBusinessId: null, hasPassword: false, isPlatformAdmin: false });
        return;
      }
    }

    const user = data.user;
    const role = data.role || null;
    const rawPerms = data.permissions;
    const businesses = data.businesses || [];
    const currentBusinessId = businesses?.[0]?.business_id || null;
    const hasPassword = data.has_password || false;
    const isPlatformAdmin = data.is_platform_admin === true;

    const resolvedPerms = resolvePermissions(role, rawPerms);
    usePermissionsStore.getState().setPermissions(resolvedPerms, role);
    await setBusinesses(businesses);
    await markSessionActive();

    set({ user, checked: true, role, permissions: rawPerms, businesses, currentBusinessId, hasPassword, isPlatformAdmin });
  },

  login: async (user, role, rawPermissions, businesses, isPlatformAdmin = false) => {
    await markSessionActive();
    const resolvedPerms = resolvePermissions(role, rawPermissions);
    usePermissionsStore.getState().setPermissions(resolvedPerms, role);
    const currentBusinessId = businesses?.[0]?.business_id || null;
    set({ user, checked: true, role, permissions: rawPermissions, businesses: businesses || [], currentBusinessId, hasPassword: false, isPlatformAdmin: isPlatformAdmin === true });
  },

  logout: async () => {
    try { await logoutSession(); } catch { /* cookie clear is best effort offline */ }
    await clearSession();
    usePermissionsStore.getState().resetPermissions();
    set({ user: false, checked: true, role: null, permissions: null, businesses: [], currentBusinessId: null, hasPassword: false, isPlatformAdmin: false });
  },
}));

// Keep x-business-id on merchant API calls without making apiFetch depend on
// this store (the bank portal imports apiFetch without needing Dexie).
setApiBusinessIdGetter(() => useAuthStore.getState?.().currentBusinessId);
