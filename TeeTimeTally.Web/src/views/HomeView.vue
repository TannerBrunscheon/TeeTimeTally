<script setup lang="ts">
import { ref, watch } from 'vue';
import { RouterLink } from 'vue-router';
import {
  Calendar,
  Flag,
  MapPin,
  RefreshCw,
  Users,
} from '@lucide/vue';
import { useCurrentUserStore } from '@/stores/currentUser';
import { useStatusBadges } from '@/composables/useStatusBadges';
import * as roundsApi from '@/api/rounds';
import { getErrorMessage } from '@/lib/api';
import { formatDate } from '@/lib/format';
import type { OpenRound } from '@/models';

const currentUser = useCurrentUserStore();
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
</script>

<template>
  <div class="py-2">
    <div v-if="currentUser.isLoading" class="my-12 flex items-center justify-center gap-2 text-[var(--clubhouse-muted)]">
      <span class="spinner-augusta spinner-augusta-sm" role="status"></span>
      <span>Loading your clubhouse profile...</span>
    </div>

    <div v-else-if="!currentUser.isAuthenticated" class="hero-augusta mb-6 p-6 md:p-10">
      <h1 class="m-0 mb-2 text-4xl font-bold tracking-tight text-white md:text-5xl">
        Welcome to TeeTimeTally
      </h1>
      <p class="m-0 text-lg text-white/90">
        Manage group golf rounds, track live scorecards, and automate skins &amp; CTH payouts.
      </p>

      <hr class="my-6 border-0 border-t border-white/25" />

      <p class="mb-4 text-lg text-white/95">Sign in or create an account to join your golf group.</p>
      <div class="flex flex-wrap gap-2.5">
        <button type="button" class="btn-gold btn-augusta-lg px-6" @click="currentUser.login()">
          Login
        </button>
        <button type="button" class="btn-augusta-light-outline btn-augusta-lg px-6" @click="currentUser.register()">
          Sign Up
        </button>
      </div>
    </div>

    <div v-else>
      <div class="mb-5 flex flex-col justify-between gap-3 border-b border-[var(--clubhouse-border)] pb-4 sm:flex-row sm:items-end">
        <div>
          <h1 class="m-0 text-3xl font-bold text-[var(--clubhouse-ink)]">Open Rounds</h1>
          <p v-if="currentUser.profile" class="m-0 mt-1 text-sm text-[var(--clubhouse-muted)]">
            Welcome back, <strong class="font-semibold text-[var(--clubhouse-ink)]">{{ currentUser.profile.fullName }}</strong>
          </p>
        </div>
        <div class="flex flex-wrap items-center gap-2">
          <RouterLink
            v-if="currentUser.isAnyScorerOrAdmin"
            :to="{ name: 'create-round' }"
            class="btn-augusta btn-augusta-sm px-4"
          >
            Start New Round
          </RouterLink>
          <RouterLink
            :to="{ name: 'groups-index' }"
            class="btn-augusta-outline btn-augusta-sm px-3"
          >
            My Groups
          </RouterLink>
          <button
            type="button"
            class="btn-augusta-secondary btn-augusta-sm px-3"
            :disabled="isLoadingRounds"
            @click="fetchOpenRounds"
          >
            <RefreshCw class="h-3.5 w-3.5" :class="{ 'animate-spin': isLoadingRounds }" />
            <span>Refresh</span>
          </button>
        </div>
      </div>

      <div v-if="isLoadingRounds" class="my-10 flex justify-center">
        <span class="spinner-augusta" role="status" aria-label="Loading open rounds"></span>
      </div>

      <div v-else-if="roundsError" class="alert-augusta-danger flex items-center justify-between gap-3">
        <span><strong>Error:</strong> {{ roundsError }}</span>
        <button type="button" class="btn-augusta-danger-outline btn-augusta-sm" @click="fetchOpenRounds">
          Try Again
        </button>
      </div>

      <div v-else-if="openRounds.length > 0" class="grid grid-cols-1 gap-4 md:grid-cols-2">
        <RouterLink
          v-for="round in openRounds"
          :key="round.roundId"
          :to="{ name: 'round-overview', params: { roundId: round.roundId } }"
          class="card-augusta block text-inherit no-underline transition-colors hover:border-[var(--augusta-text)] hover:bg-[var(--clubhouse-surface-muted)]"
        >
          <div class="card-augusta-body flex h-full flex-col justify-between">
            <div class="mb-3 flex items-start justify-between gap-2">
              <div class="min-w-0">
                <h2 class="m-0 mb-1 text-lg font-semibold text-[var(--augusta-text)]">{{ round.groupName }}</h2>
                <div class="flex items-center gap-1 text-sm text-[var(--clubhouse-muted)]">
                  <MapPin class="h-3.5 w-3.5 shrink-0" />
                  <span>{{ round.courseName }}</span>
                </div>
              </div>
              <span :class="getStatusBadgeClass(round.status)">{{ formatStatusText(round.status) }}</span>
            </div>
            <div class="flex items-center justify-between border-t border-[var(--clubhouse-border)] pt-2.5 text-xs text-[var(--clubhouse-muted)]">
              <span class="flex items-center gap-1">
                <Calendar class="h-3.5 w-3.5" />
                <span>{{ formatDate(round.roundDate) }}</span>
              </span>
              <span v-if="round.numPlayers" class="flex items-center gap-1 tabular-nums">
                <Users class="h-3.5 w-3.5" />
                <span>{{ round.numPlayers }} Players</span>
              </span>
            </div>
          </div>
        </RouterLink>
      </div>

      <div v-else class="card-augusta py-8 text-center">
        <Flag class="mx-auto mb-2 h-8 w-8 text-[var(--augusta-text)]" />
        <p class="mb-3 text-[var(--clubhouse-muted)]">No open rounds right now.</p>
        <RouterLink
          v-if="currentUser.isAnyScorerOrAdmin"
          :to="{ name: 'create-round' }"
          class="btn-augusta btn-augusta-sm px-4"
        >
          Start a Round
        </RouterLink>
      </div>
    </div>
  </div>
</template>
