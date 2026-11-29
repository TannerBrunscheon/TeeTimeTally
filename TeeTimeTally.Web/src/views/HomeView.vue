<script setup lang="ts">
import { ref, watch } from 'vue';
import { RouterLink, useRouter } from 'vue-router';
import { useCurrentUserStore } from '@/stores/currentUser';
import { useStatusBadges } from '@/composables/useStatusBadges';
import * as roundsApi from '@/api/rounds';
import { getErrorMessage } from '@/lib/api';
import type { OpenRound } from '@/models';

const currentUser = useCurrentUserStore();
const router = useRouter();
const { getStatusBadgeClass, formatStatusText } = useStatusBadges();

const openRounds = ref<OpenRound[]>([]);
const isLoadingRounds = ref(false);
const roundsError = ref<string | null>(null);

async function fetchOpenRounds() {
  isLoadingRounds.value = true;
  roundsError.value = null;
  try {
    openRounds.value = await roundsApi.getOpenRounds();
  } catch (err) {
    roundsError.value = getErrorMessage(err, 'Could not load open rounds.');
    openRounds.value = [];
  } finally {
    isLoadingRounds.value = false;
  }
}

watch(
  () => currentUser.isAuthenticated,
  (authenticated) => {
    if (authenticated) {
      fetchOpenRounds();
    } else {
      openRounds.value = [];
    }
  },
  { immediate: true },
);

function formatDate(dateString: string): string {
  if (!dateString) return 'Date N/A';
  const d = new Date(dateString);
  return Number.isNaN(d.getTime())
    ? dateString
    : d.toLocaleDateString(undefined, { year: 'numeric', month: 'long', day: 'numeric' });
}

function navigateToRound(roundId: string) {
  router.push({ name: 'round-overview', params: { roundId } });
}
</script>

<template>
  <div class="py-2">
    <div class="hero-augusta p-4 p-md-5 mb-4">
      <div class="d-flex flex-column flex-md-row justify-content-between align-items-md-center gap-3">
        <div>
          <span class="badge badge-gold mb-2 px-3 py-2 rounded-pill">
            <i class="bi bi-trophy-fill me-1"></i>Clubhouse Leaderboard &amp; Payouts
          </span>
          <h1 class="display-5 fw-bold mb-2">Welcome to TeeTimeTally</h1>
          <p class="fs-5 mb-0 opacity-90">
            Manage group golf rounds, track live scorecards, and automate skins &amp; CTH payouts.
          </p>
        </div>
      </div>

      <hr class="my-4 border-light opacity-25" />

      <div v-if="currentUser.isLoading" class="d-flex align-items-center gap-2">
        <div class="spinner-border spinner-border-sm text-warning" role="status"></div>
        <span>Loading your clubhouse profile...</span>
      </div>

      <div v-else-if="currentUser.isAuthenticated && currentUser.profile">
        <p class="lead mb-3">
          Welcome back, <strong class="text-gold">{{ currentUser.profile.fullName }}</strong>!
        </p>
        <div class="d-flex flex-wrap gap-2">
          <RouterLink
            v-if="currentUser.isAnyScorerOrAdmin"
            :to="{ name: 'create-round' }"
            class="btn btn-gold btn-lg rounded-pill px-4"
          >
            <i class="bi bi-plus-circle-fill me-2"></i>Start New Round
          </RouterLink>
          <RouterLink
            :to="{ name: 'groups-index' }"
            class="btn btn-outline-light btn-lg rounded-pill px-4"
          >
            <i class="bi bi-people me-2"></i>My Groups
          </RouterLink>
          <RouterLink
            v-if="currentUser.isAdmin"
            :to="{ name: 'admin-dashboard' }"
            class="btn btn-outline-light btn-lg rounded-pill px-4"
          >
            <i class="bi bi-shield-check me-2"></i>Admin
          </RouterLink>
        </div>
      </div>

      <div v-else>
        <p class="lead mb-3">Sign in or create an account to join your golf group.</p>
        <div class="d-flex flex-wrap gap-2">
          <button @click="currentUser.login()" class="btn btn-gold btn-lg rounded-pill px-4">
            <i class="bi bi-box-arrow-in-right me-2"></i>Login
          </button>
          <button @click="currentUser.register()" class="btn btn-outline-light btn-lg rounded-pill px-4">
            Sign Up
          </button>
        </div>
      </div>
    </div>

    <div v-if="currentUser.isAuthenticated" class="mt-4">
      <div class="d-flex justify-content-between align-items-center mb-3 pb-2 border-bottom">
        <h2 class="h3 mb-0">Open Rounds</h2>
        <button class="btn btn-sm btn-outline-primary rounded-pill" @click="fetchOpenRounds" :disabled="isLoadingRounds">
          <i class="bi bi-arrow-clockwise me-1"></i>Refresh
        </button>
      </div>

      <div v-if="isLoadingRounds" class="text-center my-5">
        <div class="spinner-border text-primary" role="status">
          <span class="visually-hidden">Loading open rounds...</span>
        </div>
      </div>

      <div v-else-if="roundsError" class="alert alert-danger d-flex justify-content-between align-items-center">
        <span><strong>Error:</strong> {{ roundsError }}</span>
        <button @click="fetchOpenRounds" class="btn btn-sm btn-outline-danger">Try Again</button>
      </div>

      <div v-else-if="openRounds.length > 0" class="row g-3">
        <div v-for="round in openRounds" :key="round.roundId" class="col-md-6">
          <div
            class="card h-100 shadow-sm round-card"
            role="button"
            @click="navigateToRound(round.roundId)"
          >
            <div class="card-body">
              <div class="d-flex justify-content-between align-items-start gap-2 mb-2">
                <div>
                  <h5 class="card-title mb-1 text-primary">{{ round.groupName }}</h5>
                  <div class="text-muted small">
                    <i class="bi bi-geo-alt-fill me-1"></i>{{ round.courseName }}
                  </div>
                </div>
                <span :class="getStatusBadgeClass(round.status)">{{ formatStatusText(round.status) }}</span>
              </div>
              <div class="d-flex justify-content-between align-items-center small text-muted mt-3 pt-2 border-top">
                <span><i class="bi bi-calendar3 me-1"></i>{{ formatDate(round.roundDate) }}</span>
                <span v-if="round.numPlayers" class="tabular-nums">
                  <i class="bi bi-people-fill me-1"></i>{{ round.numPlayers }} Players
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div v-else class="alert alert-light border text-center py-4">
        <i class="bi bi-flag fs-3 d-block mb-2 text-primary"></i>
        <p class="mb-2">No open rounds right now.</p>
        <RouterLink
          v-if="currentUser.isAnyScorerOrAdmin"
          :to="{ name: 'create-round' }"
          class="btn btn-primary btn-sm rounded-pill"
        >
          Start a Round
        </RouterLink>
      </div>
    </div>
  </div>
</template>

<style scoped>
.round-card {
  cursor: pointer;
  transition: transform 0.15s ease, box-shadow 0.15s ease;
}
.round-card:hover {
  transform: translateY(-2px);
  box-shadow: 0 6px 18px rgba(0, 75, 52, 0.12) !important;
}
</style>
