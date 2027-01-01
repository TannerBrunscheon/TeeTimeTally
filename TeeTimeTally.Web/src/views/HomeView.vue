<script setup lang="ts">
import { ref, watch } from 'vue';
import { RouterLink, useRouter } from 'vue-router';
import {
  Calendar,
  Flag,
  LogIn,
  MapPin,
  PlusCircle,
  RefreshCw,
  ShieldCheck,
  Users,
} from '@lucide/vue';
import { useCurrentUserStore } from '@/stores/currentUser';
import { useStatusBadges } from '@/composables/useStatusBadges';
import * as roundsApi from '@/api/rounds';
import { getErrorMessage } from '@/lib/api';
import { formatDate } from '@/lib/format';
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

function navigateToRound(roundId: string) {
  router.push({ name: 'round-overview', params: { roundId } });
}
</script>

<template>
  <div class="py-2">
    <div class="hero-augusta mb-6 p-6 md:p-10">
      <div class="flex flex-col justify-between gap-4 md:flex-row md:items-center">
        <div>
          <h1 class="m-0 mb-2 text-4xl font-bold tracking-tight text-white md:text-5xl">
            Welcome to TeeTimeTally
          </h1>
          <p class="m-0 text-lg text-white/90">
            Manage group golf rounds, track live scorecards, and automate skins &amp; CTH payouts.
          </p>
        </div>
      </div>

      <hr class="my-6 border-0 border-t border-white/25" />

      <div v-if="currentUser.isLoading" class="flex items-center gap-2 text-white/90">
        <span class="spinner-augusta spinner-augusta-sm" role="status"></span>
        <span>Loading your clubhouse profile...</span>
      </div>

      <div v-else-if="currentUser.isAuthenticated && currentUser.profile">
        <p class="mb-4 text-lg text-white/95">
          Welcome back, <strong class="text-gold">{{ currentUser.profile.fullName }}</strong>!
        </p>
        <div class="flex flex-wrap gap-2.5">
          <RouterLink
            v-if="currentUser.isAnyScorerOrAdmin"
            :to="{ name: 'create-round' }"
            class="btn-gold btn-augusta-lg rounded-full px-6"
          >
            <PlusCircle class="h-5 w-5" />
            <span>Start New Round</span>
          </RouterLink>
          <RouterLink
            :to="{ name: 'groups-index' }"
            class="btn-augusta-light-outline btn-augusta-lg rounded-full px-6"
          >
            <Users class="h-5 w-5" />
            <span>My Groups</span>
          </RouterLink>
          <RouterLink
            v-if="currentUser.isAdmin"
            :to="{ name: 'admin-dashboard' }"
            class="btn-augusta-light-outline btn-augusta-lg rounded-full px-6"
          >
            <ShieldCheck class="h-5 w-5" />
            <span>Admin</span>
          </RouterLink>
        </div>
      </div>

      <div v-else>
        <p class="mb-4 text-lg text-white/95">Sign in or create an account to join your golf group.</p>
        <div class="flex flex-wrap gap-2.5">
          <button type="button" class="btn-gold btn-augusta-lg rounded-full px-6" @click="currentUser.login()">
            <LogIn class="h-5 w-5" />
            <span>Login</span>
          </button>
          <button type="button" class="btn-augusta-light-outline btn-augusta-lg rounded-full px-6" @click="currentUser.register()">
            Sign Up
          </button>
        </div>
      </div>
    </div>

    <div v-if="currentUser.isAuthenticated" class="mt-6">
      <div class="mb-4 flex items-center justify-between border-b border-[var(--clubhouse-border)] pb-2">
        <h2 class="m-0 text-2xl font-bold text-[var(--clubhouse-ink)]">Open Rounds</h2>
        <button
          type="button"
          class="btn-augusta-outline btn-augusta-sm rounded-full px-3"
          :disabled="isLoadingRounds"
          @click="fetchOpenRounds"
        >
          <RefreshCw class="h-3.5 w-3.5" :class="{ 'animate-spin': isLoadingRounds }" />
          <span>Refresh</span>
        </button>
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
        <div
          v-for="round in openRounds"
          :key="round.roundId"
          class="card-augusta cursor-pointer transition-all hover:-translate-y-0.5 hover:shadow-md"
          role="button"
          tabindex="0"
          @click="navigateToRound(round.roundId)"
          @keydown.enter.prevent="navigateToRound(round.roundId)"
        >
          <div class="card-augusta-body flex h-full flex-col justify-between">
            <div class="mb-3 flex items-start justify-between gap-2">
              <div>
                <h3 class="m-0 mb-1 text-lg font-semibold text-[var(--augusta-green)]">{{ round.groupName }}</h3>
                <div class="flex items-center gap-1 text-sm text-slate-600">
                  <MapPin class="h-3.5 w-3.5 shrink-0" />
                  <span>{{ round.courseName }}</span>
                </div>
              </div>
              <span :class="getStatusBadgeClass(round.status)">{{ formatStatusText(round.status) }}</span>
            </div>
            <div class="flex items-center justify-between border-t border-[var(--clubhouse-border)] pt-2.5 text-xs text-slate-600">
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
        </div>
      </div>

      <div v-else class="card-augusta py-8 text-center">
        <Flag class="mx-auto mb-2 h-8 w-8 text-[var(--augusta-green)]" />
        <p class="mb-3 text-slate-600">No open rounds right now.</p>
        <RouterLink
          v-if="currentUser.isAnyScorerOrAdmin"
          :to="{ name: 'create-round' }"
          class="btn-augusta btn-augusta-sm rounded-full px-4"
        >
          Start a Round
        </RouterLink>
      </div>
    </div>
  </div>
</template>
