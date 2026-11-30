<script setup lang="ts">
import { watch } from 'vue';
import { RouterLink, RouterView } from 'vue-router';
import { useAuth0 } from '@auth0/auth0-vue';
import { useCurrentUserStore } from '@/stores/currentUser';

const auth0 = useAuth0();
const currentUser = useCurrentUserStore();

watch(
  () => [auth0.isLoading.value, auth0.isAuthenticated.value] as const,
  async ([authLoading, authAuthenticated]) => {
    if (!authLoading && authAuthenticated) {
      await currentUser.loadProfile();
    } else if (!authLoading && !authAuthenticated) {
      currentUser.profile = null;
    }
  },
  { immediate: true },
);
</script>

<template>
  <header>
    <nav class="navbar navbar-expand-lg navbar-dark navbar-augusta" aria-label="Main navigation">
      <div class="container">
        <RouterLink class="navbar-brand d-flex align-items-center gap-2" :to="{ name: 'home' }">
          <img src="/favicon.svg" alt="" width="28" height="28" class="flex-shrink-0" />
          <span>TeeTimeTally</span>
        </RouterLink>
        <button
          class="navbar-toggler"
          type="button"
          data-bs-toggle="collapse"
          data-bs-target="#navbarNav"
          aria-controls="navbarNav"
          aria-expanded="false"
          aria-label="Toggle navigation"
        >
          <span class="navbar-toggler-icon"></span>
        </button>

        <div class="collapse navbar-collapse" id="navbarNav">
          <ul class="navbar-nav me-auto mb-2 mb-lg-0 gap-lg-1">
            <li class="nav-item">
              <RouterLink class="nav-link" :to="{ name: 'home' }" exact-active-class="active">
                <i class="bi bi-house-door me-1"></i>Home
              </RouterLink>
            </li>
            <li class="nav-item" v-if="currentUser.isAuthenticated">
              <RouterLink class="nav-link" :to="{ name: 'groups-index' }" active-class="active">
                <i class="bi bi-people me-1"></i>Groups
              </RouterLink>
            </li>
            <li class="nav-item" v-if="currentUser.isAuthenticated">
              <RouterLink class="nav-link" :to="{ name: 'courses-index' }" active-class="active">
                <i class="bi bi-geo-alt me-1"></i>Courses
              </RouterLink>
            </li>
            <li class="nav-item" v-if="currentUser.isAdmin">
              <RouterLink class="nav-link" :to="{ name: 'admin-dashboard' }" active-class="active">
                <i class="bi bi-shield-check me-1"></i>Admin
              </RouterLink>
            </li>
          </ul>

          <div v-if="currentUser.isLoading" class="d-flex align-items-center text-white-50 me-2">
            <div class="spinner-border spinner-border-sm" role="status">
              <span class="visually-hidden">Loading...</span>
            </div>
          </div>

          <template v-else-if="currentUser.isAuthenticated && currentUser.profile">
            <ul class="navbar-nav ms-auto">
              <li class="nav-item dropdown">
                <a
                  class="nav-link dropdown-toggle d-flex align-items-center"
                  href="#"
                  id="navbarDropdownUser"
                  role="button"
                  data-bs-toggle="dropdown"
                  aria-expanded="false"
                >
                  <img
                    v-if="currentUser.profileImage"
                    :src="currentUser.profileImage"
                    alt="User"
                    class="rounded-circle me-2"
                    style="width: 26px; height: 26px; object-fit: cover; border: 1.5px solid var(--masters-gold);"
                  />
                  <span
                    v-else
                    class="d-inline-flex align-items-center justify-content-center rounded-circle me-2 badge-gold"
                    style="width: 26px; height: 26px; font-size: 0.8rem;"
                  >
                    {{ currentUser.profile.fullName.charAt(0).toUpperCase() || '?' }}
                  </span>
                  <span>{{ currentUser.profile.fullName }}</span>
                </a>
                <ul class="dropdown-menu dropdown-menu-end shadow-sm" aria-labelledby="navbarDropdownUser">
                  <li class="dropdown-header small text-muted">
                    {{ currentUser.isAdmin ? 'System Admin' : currentUser.isAnyScorerOrAdmin ? 'Group Scorer' : 'Member' }}
                  </li>
                  <li>
                    <RouterLink :to="{ name: 'profile' }" class="dropdown-item">
                      <i class="bi bi-person me-2"></i>Profile
                    </RouterLink>
                  </li>
                  <li v-if="currentUser.isAdmin">
                    <RouterLink :to="{ name: 'admin-dashboard' }" class="dropdown-item">
                      <i class="bi bi-shield-check me-2"></i>Admin Dashboard
                    </RouterLink>
                  </li>
                  <li><hr class="dropdown-divider" /></li>
                  <li>
                    <button class="dropdown-item text-danger" type="button" @click="currentUser.logout()">
                      <i class="bi bi-box-arrow-right me-2"></i>Logout
                    </button>
                  </li>
                </ul>
              </li>
            </ul>
          </template>

          <template v-else>
            <div class="d-flex gap-2 ms-auto">
              <button class="btn btn-outline-light btn-sm px-3 rounded-pill" @click="currentUser.login()">
                Login
              </button>
              <button class="btn btn-gold btn-sm px-3 rounded-pill" @click="currentUser.register()">
                Sign Up
              </button>
            </div>
          </template>
        </div>
      </div>
    </nav>
  </header>

  <main class="container py-4 flex-grow-1">
    <div v-if="currentUser.profileError && auth0.isAuthenticated.value" class="alert alert-danger d-flex justify-content-between align-items-center">
      <span><i class="bi bi-exclamation-triangle-fill me-2"></i>{{ currentUser.profileError }}</span>
      <button class="btn btn-sm btn-outline-danger" @click="currentUser.logout()">Logout</button>
    </div>
    <RouterView />
  </main>

  <footer class="footer-augusta mt-auto py-3">
    <div class="container text-center">
      <i class="bi bi-flag-fill me-1" style="color: var(--augusta-green);"></i>
      <span>&copy; {{ new Date().getFullYear() }} TeeTimeTally</span>
    </div>
  </footer>
</template>
