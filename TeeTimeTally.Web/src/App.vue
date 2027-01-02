<script setup lang="ts">
import { ref, watch } from 'vue';
import { RouterLink, RouterView, useRoute } from 'vue-router';
import {
  AlertTriangle,
  ChevronDown,
  Flag,
  Home,
  LogOut,
  MapPin,
  Menu,
  Monitor,
  Moon,
  ShieldCheck,
  Sun,
  User,
  Users,
  X,
} from '@lucide/vue';
import { useCurrentUserStore } from '@/stores/currentUser';
import { useThemePreference, type ThemePreference } from '@/composables/useThemePreference';
import { authSession } from '@/lib/authSession';

const currentUser = useCurrentUserStore();
const { preference, setPreference } = useThemePreference();
const route = useRoute();

const popoverThemeOptions: Array<{ value: ThemePreference; label: string; icon: typeof Monitor }> = [
  { value: 'system', label: 'Auto', icon: Monitor },
  { value: 'light', label: 'Light', icon: Sun },
  { value: 'dark', label: 'Dark', icon: Moon },
];

const mobileMenuOpen = ref(false);
const userMenuPopoverRef = ref<HTMLElement | null>(null);
const userMenuTriggerRef = ref<HTMLButtonElement | null>(null);

watch(
  () => [authSession.isLoading.value, authSession.isAuthenticated.value] as const,
  async ([authLoading, authAuthenticated]) => {
    if (!authLoading && authAuthenticated) {
      await currentUser.loadProfile();
    } else if (!authLoading && !authAuthenticated) {
      currentUser.profile = null;
    }
  },
  { immediate: true },
);

function positionUserMenu() {
  if (CSS.supports?.('position-area', 'block-end span-inline-start')) return;
  const trigger = userMenuTriggerRef.value;
  const popover = userMenuPopoverRef.value;
  if (!trigger || !popover) return;
  const rect = trigger.getBoundingClientRect();
  popover.style.position = 'fixed';
  popover.style.top = `${rect.bottom + 8}px`;
  popover.style.right = `${Math.max(12, window.innerWidth - rect.right)}px`;
  popover.style.left = 'auto';
}

function closeMenus() {
  mobileMenuOpen.value = false;
  userMenuPopoverRef.value?.hidePopover?.();
}

watch(() => route.fullPath, closeMenus);

function handleLogout() {
  closeMenus();
  currentUser.logout();
}
</script>

<template>
  <a href="#main-content" class="skip-link">Skip to main content</a>
  <header>
    <nav class="navbar-augusta" aria-label="Main navigation">
      <div class="container-augusta">
        <div class="flex h-16 items-center justify-between gap-4">
          <RouterLink
            class="navbar-brand flex items-center gap-2 no-underline"
            :to="{ name: 'home' }"
            @click="closeMenus"
          >
            <img src="/favicon.svg" alt="" width="28" height="28" class="shrink-0" />
            <span>TeeTimeTally</span>
          </RouterLink>

          <button
            type="button"
            class="inline-flex items-center justify-center rounded-md border border-white/30 p-2 text-white hover:bg-white/10 lg:hidden"
            :aria-expanded="mobileMenuOpen"
            aria-controls="main-mobile-nav"
            aria-label="Toggle navigation"
            @click="mobileMenuOpen = !mobileMenuOpen"
          >
            <X v-if="mobileMenuOpen" class="h-5 w-5" />
            <Menu v-else class="h-5 w-5" />
          </button>

          <div class="hidden flex-1 items-center justify-between lg:flex">
            <ul class="m-0 flex list-none items-center gap-1 p-0">
              <li>
                <RouterLink class="nav-link inline-flex items-center gap-1.5 no-underline" :to="{ name: 'home' }" exact-active-class="active">
                  <Home class="h-4 w-4" />
                  <span>Home</span>
                </RouterLink>
              </li>
              <li v-if="currentUser.isAuthenticated">
                <RouterLink class="nav-link inline-flex items-center gap-1.5 no-underline" :to="{ name: 'groups-index' }" active-class="active">
                  <Users class="h-4 w-4" />
                  <span>Groups</span>
                </RouterLink>
              </li>
              <li v-if="currentUser.isAuthenticated">
                <RouterLink class="nav-link inline-flex items-center gap-1.5 no-underline" :to="{ name: 'courses-index' }" active-class="active">
                  <MapPin class="h-4 w-4" />
                  <span>Courses</span>
                </RouterLink>
              </li>
              <li v-if="currentUser.isAdmin">
                <RouterLink class="nav-link inline-flex items-center gap-1.5 no-underline" :to="{ name: 'admin-dashboard' }" active-class="active">
                  <ShieldCheck class="h-4 w-4" />
                  <span>Admin</span>
                </RouterLink>
              </li>
            </ul>

            <div v-if="currentUser.isLoading" class="flex items-center text-white/70">
              <span class="spinner-augusta spinner-augusta-sm" role="status" aria-label="Loading"></span>
            </div>

            <template v-else-if="currentUser.isAuthenticated && currentUser.profile">
              <div class="relative">
                <button
                  ref="userMenuTriggerRef"
                  type="button"
                  popovertarget="user-menu-popover"
                  class="user-menu-anchor nav-link inline-flex items-center gap-2 border-0 bg-transparent cursor-pointer"
                  aria-haspopup="menu"
                  @click="positionUserMenu"
                >
                  <img
                    v-if="currentUser.profileImage"
                    :src="currentUser.profileImage"
                    alt="User"
                    width="28"
                    height="28"
                    decoding="async"
                    class="h-7 w-7 rounded-full object-cover"
                    style="border: 1.5px solid var(--masters-gold);"
                  />
                  <span
                    v-else
                    class="badge-gold inline-flex h-7 w-7 items-center justify-center rounded-full p-0 text-xs"
                  >
                    {{ currentUser.profile.fullName.charAt(0).toUpperCase() || '?' }}
                  </span>
                  <span>{{ currentUser.profile.fullName }}</span>
                  <ChevronDown class="h-4 w-4 opacity-80" />
                </button>

                <div
                  id="user-menu-popover"
                  ref="userMenuPopoverRef"
                  popover="auto"
                  class="popover-menu-augusta"
                  role="menu"
                  @beforetoggle="positionUserMenu"
                >
                  <div class="px-4 py-1.5 text-xs font-semibold uppercase tracking-wide text-[var(--clubhouse-muted)]">
                    {{ currentUser.isAdmin ? 'System Admin' : currentUser.isAnyScorerOrAdmin ? 'Group Scorer' : 'Member' }}
                  </div>
                  <RouterLink
                    :to="{ name: 'profile' }"
                    class="flex items-center gap-2 px-4 py-2 text-sm text-[var(--clubhouse-ink)] no-underline hover:bg-[var(--augusta-sage)]"
                    role="menuitem"
                    @click="closeMenus"
                  >
                    <User class="h-4 w-4 text-[var(--augusta-text)]" />
                    <span>Profile</span>
                  </RouterLink>
                  <RouterLink
                    v-if="currentUser.isAdmin"
                    :to="{ name: 'admin-dashboard' }"
                    class="flex items-center gap-2 px-4 py-2 text-sm text-[var(--clubhouse-ink)] no-underline hover:bg-[var(--augusta-sage)]"
                    role="menuitem"
                    @click="closeMenus"
                  >
                    <ShieldCheck class="h-4 w-4 text-[var(--augusta-text)]" />
                    <span>Admin Dashboard</span>
                  </RouterLink>
                  <hr class="my-1 border-0 border-t border-[var(--clubhouse-border)]" />
                  <div class="px-3 py-1.5">
                    <div class="mb-1 text-[11px] font-semibold uppercase tracking-wide text-[var(--clubhouse-muted)]">
                      Theme
                    </div>
                    <div
                      class="grid grid-cols-3 gap-1 rounded-md border border-[var(--clubhouse-border)] p-0.5"
                      role="radiogroup"
                      aria-label="Theme"
                    >
                      <button
                        v-for="opt in popoverThemeOptions"
                        :key="opt.value"
                        type="button"
                        role="radio"
                        :aria-checked="preference === opt.value"
                        :title="opt.label"
                        class="flex cursor-pointer items-center justify-center gap-1 rounded border-0 px-2 py-1 text-xs font-medium transition-colors"
                        :class="
                          preference === opt.value
                            ? 'bg-[var(--augusta-sage)] text-[var(--augusta-pine-text)]'
                            : 'bg-transparent text-[var(--clubhouse-muted)] hover:text-[var(--clubhouse-ink)]'
                        "
                        @click="setPreference(opt.value)"
                      >
                        <component :is="opt.icon" class="h-3.5 w-3.5" />
                        <span>{{ opt.label }}</span>
                      </button>
                    </div>
                  </div>
                  <hr class="my-1 border-0 border-t border-[var(--clubhouse-border)]" />
                  <button
                    type="button"
                    class="flex w-full cursor-pointer items-center gap-2 border-0 bg-transparent px-4 py-2 text-left text-sm text-[var(--clubhouse-danger-text)] hover:bg-[var(--clubhouse-danger-bg)]"
                    role="menuitem"
                    @click="handleLogout"
                  >
                    <LogOut class="h-4 w-4" />
                    <span>Logout</span>
                  </button>
                </div>
              </div>
            </template>

            <div v-else class="flex items-center gap-2">
              <button
                type="button"
                class="btn-augusta-light-outline rounded-full px-4"
                @click="currentUser.login()"
              >
                Login
              </button>
              <button
                type="button"
                class="btn-gold btn-augusta-sm rounded-full px-4"
                @click="currentUser.register()"
              >
                Sign Up
              </button>
            </div>
          </div>
        </div>

        <!-- Mobile navigation drawer -->
        <div
          v-show="mobileMenuOpen"
          id="main-mobile-nav"
          class="border-t border-white/15 pb-4 pt-2 lg:hidden"
        >
          <ul class="m-0 flex list-none flex-col gap-1 p-0">
            <li>
              <RouterLink class="nav-link flex items-center gap-2 no-underline" :to="{ name: 'home' }" exact-active-class="active" @click="closeMenus">
                <Home class="h-4 w-4" />
                <span>Home</span>
              </RouterLink>
            </li>
            <li v-if="currentUser.isAuthenticated">
              <RouterLink class="nav-link flex items-center gap-2 no-underline" :to="{ name: 'groups-index' }" active-class="active" @click="closeMenus">
                <Users class="h-4 w-4" />
                <span>Groups</span>
              </RouterLink>
            </li>
            <li v-if="currentUser.isAuthenticated">
              <RouterLink class="nav-link flex items-center gap-2 no-underline" :to="{ name: 'courses-index' }" active-class="active" @click="closeMenus">
                <MapPin class="h-4 w-4" />
                <span>Courses</span>
              </RouterLink>
            </li>
            <li v-if="currentUser.isAdmin">
              <RouterLink class="nav-link flex items-center gap-2 no-underline" :to="{ name: 'admin-dashboard' }" active-class="active" @click="closeMenus">
                <ShieldCheck class="h-4 w-4" />
                <span>Admin</span>
              </RouterLink>
            </li>
          </ul>

          <div v-if="currentUser.isAuthenticated && currentUser.profile" class="mt-3 border-t border-white/15 pt-3 flex flex-col gap-1">
            <RouterLink class="nav-link flex items-center gap-2 no-underline" :to="{ name: 'profile' }" @click="closeMenus">
              <User class="h-4 w-4" />
              <span>{{ currentUser.profile.fullName }} (Profile)</span>
            </RouterLink>
            <button
              type="button"
              class="nav-link flex w-full cursor-pointer items-center gap-2 border-0 bg-transparent text-left text-amber-200"
              @click="handleLogout"
            >
              <LogOut class="h-4 w-4" />
              <span>Logout</span>
            </button>
          </div>
          <div v-else-if="!currentUser.isLoading" class="mt-3 flex gap-2 border-t border-white/15 pt-3">
            <button type="button" class="btn-augusta-light-outline flex-1 rounded-full" @click="currentUser.login()">
              Login
            </button>
            <button type="button" class="btn-gold btn-augusta-sm flex-1 rounded-full" @click="currentUser.register()">
              Sign Up
            </button>
          </div>
        </div>
      </div>
    </nav>
  </header>

  <main id="main-content" tabindex="-1" class="container-augusta flex-1 py-6 focus:outline-none">
    <div
      v-if="currentUser.profileError && authSession.isAuthenticated.value"
      class="alert-augusta-danger mb-4 flex items-center justify-between gap-3"
    >
      <span class="flex items-center gap-2">
        <AlertTriangle class="h-4 w-4 shrink-0" />
        <span>{{ currentUser.profileError }}</span>
      </span>
      <button type="button" class="btn-augusta-danger-outline btn-augusta-sm" @click="currentUser.logout()">
        Logout
      </button>
    </div>
    <RouterView />
  </main>

  <footer class="footer-augusta mt-auto py-3">
    <div class="container-augusta flex items-center justify-center gap-1.5 text-center">
      <Flag class="h-4 w-4 text-[var(--augusta-text)]" />
      <span>&copy; {{ new Date().getFullYear() }} TeeTimeTally</span>
    </div>
  </footer>
</template>
