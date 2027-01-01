<script setup lang="ts">
import { ref, onMounted, computed, watch } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { Flag, Shuffle, UserPlus, Users } from '@lucide/vue';
import * as groupsApi from '@/api/groups';
import * as coursesApi from '@/api/courses';
import * as roundsApi from '@/api/rounds';
import { useCurrentUserStore } from '@/stores/currentUser';
import { getErrorMessage } from '@/lib/api';
import type { CourseSummary, Group, GroupMember, TeamDefinitionRequest } from '@/models';
import AddMembersModal from '@/views/Groups/GroupDetail/AddMembersModal.vue';

const route = useRoute();
const router = useRouter();
const currentUser = useCurrentUserStore();
const addMembersModalRef = ref<InstanceType<typeof AddMembersModal> | null>(null);

const isLoading = ref(true);
const isSubmitting = ref(false);
const errorMessage = ref<string | null>(null);

const userGroups = ref<Group[]>([]);
const groupMembers = ref<GroupMember[]>([]);
const availableCourses = ref<CourseSummary[]>([]);

const selectedGroupId = ref('');
const selectedCourseId = ref('');
const roundDate = ref(new Date().toISOString().split('T')[0]);
const selectedGolferIds = ref<string[]>([]);
const teams = ref<TeamDefinitionRequest[]>([]);
const numberOfThreePersonTeams = ref(0);

const scorableGroups = computed(() => userGroups.value.filter((g) => currentUser.isScorerFor(g.id)));
const selectedGroup = computed(() => scorableGroups.value.find((g) => g.id === selectedGroupId.value));
const hasFinancialConfig = computed(() => !!selectedGroup.value?.activeFinancialConfiguration);
const hasEnoughMembers = computed(() => groupMembers.value.length >= 6);

const selectedGolfers = computed(() =>
  groupMembers.value.filter((m) => selectedGolferIds.value.includes(m.golferId)),
);

const unassignedGolfers = computed(() => {
  const assigned = new Set(teams.value.flatMap((t) => t.golferIdsInTeam));
  return selectedGolfers.value.filter((g) => !assigned.has(g.golferId));
});

const isFormValid = computed(() => {
  if (!selectedGroupId.value || !selectedCourseId.value || !hasFinancialConfig.value) return false;
  if (selectedGolfers.value.length < 6 || teams.value.length === 0) return false;
  const assigned = teams.value.flatMap((t) => t.golferIdsInTeam);
  return assigned.length === selectedGolfers.value.length && !assigned.includes('');
});

const threePersonTeamOptions = computed(() => {
  const numPlayers = selectedGolferIds.value.length;
  if (numPlayers < 3) return [0];
  const max = Math.floor(numPlayers / 3);
  const options: number[] = [];
  for (let i = 0; i <= max; i++) {
    if (numPlayers - i * 3 >= 0 && (numPlayers - i * 3) % 2 === 0) {
      options.push(i);
    }
  }
  return options;
});

function availableOptionsFor(currentGolferIdInSlot: string): GroupMember[] {
  const options = [...unassignedGolfers.value];
  if (currentGolferIdInSlot && !options.some((g) => g.golferId === currentGolferIdInSlot)) {
    const current = selectedGolfers.value.find((g) => g.golferId === currentGolferIdInSlot);
    if (current) {
      options.push(current);
      options.sort((a, b) => a.fullName.localeCompare(b.fullName));
    }
  }
  return options;
}

function resetRoundDetails() {
  selectedCourseId.value = selectedGroup.value?.defaultCourseId || '';
  selectedGolferIds.value = [];
  teams.value = [];
  errorMessage.value = null;
}

function prepareTeamSlots() {
  errorMessage.value = null;
  const numPlayers = selectedGolferIds.value.length;
  const numThree = numberOfThreePersonTeams.value;

  if (numPlayers < 6) {
    errorMessage.value = 'Please select at least 6 players to form teams.';
    return;
  }

  const remaining = numPlayers - numThree * 3;
  if (remaining < 0 || remaining % 2 !== 0) {
    errorMessage.value = `${numThree} team(s) of 3 leaves ${remaining} player(s), which cannot form pairs.`;
    teams.value = [];
    return;
  }

  const newTeams: TeamDefinitionRequest[] = [];
  let teamNumber = 1;
  for (let i = 0; i < numThree; i++) {
    newTeams.push({ teamNameOrNumber: `Team ${teamNumber++}`, golferIdsInTeam: Array(3).fill('') });
  }
  for (let i = 0; i < remaining / 2; i++) {
    newTeams.push({ teamNameOrNumber: `Team ${teamNumber++}`, golferIdsInTeam: Array(2).fill('') });
  }
  teams.value = newTeams;
}

function selectAllMembers() {
  selectedGolferIds.value = groupMembers.value.map((m) => m.golferId);
}

function clearSelectedMembers() {
  selectedGolferIds.value = [];
}

function randomizeTeams() {
  if (selectedGolferIds.value.length < 6) return;

  const currentSlotCount = teams.value.reduce((sum, t) => sum + t.golferIdsInTeam.length, 0);
  if (teams.value.length === 0 || currentSlotCount !== selectedGolferIds.value.length) {
    prepareTeamSlots();
  }
  if (teams.value.length === 0) return;

  const shuffled = [...selectedGolferIds.value];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }

  let idx = 0;
  teams.value = teams.value.map((team) => ({
    ...team,
    golferIdsInTeam: team.golferIdsInTeam.map(() => shuffled[idx++] ?? ''),
  }));
}

async function handleCreateRound() {
  if (!isFormValid.value) return;
  isSubmitting.value = true;
  errorMessage.value = null;
  try {
    const created = await roundsApi.startRound(selectedGroupId.value, {
      courseId: selectedCourseId.value,
      roundDate: roundDate.value,
      allParticipatingGolferIds: selectedGolferIds.value,
      teams: teams.value,
    });
    router.push({ name: 'round-overview', params: { roundId: created.roundId } });
  } catch (err) {
    errorMessage.value = getErrorMessage(err, 'Failed to create round.');
  } finally {
    isSubmitting.value = false;
  }
}

async function handleMembersAdded() {
  if (!selectedGroupId.value) return;
  try {
    groupMembers.value = await groupsApi.getGroupMembers(selectedGroupId.value);
  } catch (err) {
    errorMessage.value = getErrorMessage(err, 'Failed to reload group members.');
  }
}

watch(selectedGroupId, async (newGroupId) => {
  resetRoundDetails();
  if (!newGroupId) {
    groupMembers.value = [];
    return;
  }
  isLoading.value = true;
  try {
    groupMembers.value = await groupsApi.getGroupMembers(newGroupId);
  } catch (err) {
    errorMessage.value = getErrorMessage(err, 'Failed to load group members.');
    groupMembers.value = [];
  } finally {
    isLoading.value = false;
  }
});

watch(selectedGolferIds, (newSelection) => {
  const numPlayers = newSelection.length;
  if (!threePersonTeamOptions.value.includes(numberOfThreePersonTeams.value)) {
    numberOfThreePersonTeams.value = numPlayers % 2 !== 0 && numPlayers >= 3 ? 1 : 0;
  }
  teams.value = [];
});

onMounted(async () => {
  isLoading.value = true;
  errorMessage.value = null;
  try {
    const [groups, courses] = await Promise.all([
      groupsApi.getAllGroups(),
      coursesApi.searchCourses({ limit: 100 }),
    ]);
    userGroups.value = groups;
    availableCourses.value = courses;

    const queryGroupId = typeof route.query.groupId === 'string' ? route.query.groupId : '';
    if (queryGroupId && scorableGroups.value.some((g) => g.id === queryGroupId)) {
      selectedGroupId.value = queryGroupId;
    } else if (scorableGroups.value.length === 1) {
      selectedGroupId.value = scorableGroups.value[0].id;
    }
  } catch (err) {
    errorMessage.value = getErrorMessage(err, 'Failed to load groups or courses.');
  } finally {
    isLoading.value = false;
  }
});
</script>

<template>
  <div class="mb-8">
    <h1 class="m-0 mb-5 text-3xl font-bold text-[var(--clubhouse-ink)]">Start a New Round</h1>

    <div class="card-augusta mb-5">
      <div class="card-augusta-header">Step 1: Select a Group</div>
      <div class="card-augusta-body">
        <div v-if="isLoading && scorableGroups.length === 0" class="flex justify-center py-6">
          <span class="spinner-augusta" role="status"></span>
        </div>
        <div v-else-if="scorableGroups.length === 0" class="alert-augusta-warning">
          You are not a Scorer for any group yet. Ask a group Scorer or Admin to promote you, or create a new group.
        </div>
        <div v-else>
          <label for="group-select" class="label-augusta">Group</label>
          <select id="group-select" v-model="selectedGroupId" class="select-augusta">
            <option disabled value="">Select a group...</option>
            <option v-for="group in scorableGroups" :key="group.id" :value="group.id">
              {{ group.name }}
            </option>
          </select>
        </div>
      </div>
    </div>

    <div v-if="selectedGroupId">
      <div v-if="isLoading" class="flex justify-center py-8">
        <span class="spinner-augusta" role="status"></span>
      </div>

      <div v-else-if="!hasFinancialConfig" class="alert-augusta-danger mb-5">
        <h3 class="m-0 mb-1 text-base font-bold">Financial Configuration Required</h3>
        <p class="m-0 mb-3 text-sm">Set up an active financial configuration for this group before starting a round.</p>
        <router-link
          :to="{ name: 'group-detail', params: { groupId: selectedGroupId } }"
          class="btn-augusta-danger btn-augusta-sm rounded-full px-4"
        >
          Go to Group Settings
        </router-link>
      </div>

      <div v-else>
        <div class="card-augusta mb-5">
          <div class="card-augusta-header">Step 2: Round Details</div>
          <div class="card-augusta-body">
            <div class="grid grid-cols-1 gap-4 md:grid-cols-2">
              <div>
                <label for="course-select" class="label-augusta">Golf Course</label>
                <select id="course-select" v-model="selectedCourseId" class="select-augusta">
                  <option disabled value="">Select a course...</option>
                  <option v-for="course in availableCourses" :key="course.id" :value="course.id">
                    {{ course.name }}
                  </option>
                </select>
              </div>
              <div>
                <label for="round-date" class="label-augusta">Round Date</label>
                <input id="round-date" v-model="roundDate" type="date" class="input-augusta" />
              </div>
            </div>
          </div>
        </div>

        <div class="card-augusta mb-5">
          <div class="card-augusta-header">
            <span>Step 3: Select Players ({{ selectedGolferIds.length }} selected)</span>
            <button
              type="button"
              class="btn-augusta-light-outline rounded-full px-3"
              @click="addMembersModalRef?.openModal()"
            >
              <UserPlus class="h-3.5 w-3.5" />
              <span>Add Members</span>
            </button>
          </div>
          <div class="card-augusta-body">
            <div v-if="!hasEnoughMembers" class="alert-augusta-warning">
              A round requires at least 6 members in the group. Add more members first.
            </div>
            <div v-else>
              <div class="mb-3 flex flex-wrap items-center justify-between gap-2">
                <p class="m-0 text-xs text-slate-600">Select at least 6 golfers participating in today's round.</p>
                <div class="flex gap-2">
                  <button
                    type="button"
                    class="btn-augusta-outline btn-augusta-sm rounded-full px-3"
                    :disabled="selectedGolferIds.length === groupMembers.length"
                    @click="selectAllMembers"
                  >
                    Select All ({{ groupMembers.length }})
                  </button>
                  <button
                    type="button"
                    class="btn-augusta-secondary btn-augusta-sm rounded-full px-3"
                    :disabled="selectedGolferIds.length === 0"
                    @click="clearSelectedMembers"
                  >
                    Clear
                  </button>
                </div>
              </div>
              <div class="grid grid-cols-2 gap-2 md:grid-cols-3 lg:grid-cols-4">
                <label
                  v-for="member in groupMembers"
                  :key="member.golferId"
                  class="flex cursor-pointer items-center gap-2 rounded-md border border-[var(--clubhouse-border)] px-2.5 py-2 text-sm hover:bg-[var(--augusta-sage)]"
                >
                  <input
                    v-model="selectedGolferIds"
                    class="h-4 w-4 accent-[var(--augusta-green)]"
                    type="checkbox"
                    :value="member.golferId"
                  />
                  <span class="truncate">{{ member.fullName }}</span>
                </label>
              </div>
            </div>
          </div>
        </div>

        <div class="card-augusta mb-5">
          <div class="card-augusta-header">Step 4: Form Teams</div>
          <div class="card-augusta-body">
            <div class="mb-4 flex flex-wrap items-center gap-2">
              <button
                type="button"
                class="btn-augusta btn-augusta-sm rounded-full px-4"
                :disabled="selectedGolferIds.length < 6"
                @click="prepareTeamSlots"
              >
                <Users class="h-3.5 w-3.5" />
                <span>Prepare Team Slots</span>
              </button>

              <div v-if="selectedGolferIds.length >= 3" class="flex items-center gap-2 md:ml-2">
                <label for="three-person-teams" class="whitespace-nowrap text-xs font-medium text-slate-600">
                  3-person teams:
                </label>
                <select
                  id="three-person-teams"
                  v-model.number="numberOfThreePersonTeams"
                  class="select-augusta w-20 py-1 text-sm"
                >
                  <option v-for="n in threePersonTeamOptions" :key="n" :value="n">{{ n }}</option>
                </select>
              </div>

              <button
                type="button"
                class="btn-gold btn-augusta-sm ml-auto rounded-full px-4"
                :disabled="selectedGolferIds.length < 6"
                @click="randomizeTeams"
              >
                <Shuffle class="h-3.5 w-3.5" />
                <span>Randomize Teams</span>
              </button>
            </div>

            <div v-if="teams.length > 0" class="grid grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-3">
              <div v-for="(team, teamIndex) in teams" :key="teamIndex" class="card-augusta h-full">
                <div class="card-augusta-header-subtle py-2">
                  <input v-model="team.teamNameOrNumber" type="text" class="input-augusta py-1 text-sm font-semibold" />
                </div>
                <ul class="m-0 list-none divide-y divide-[var(--clubhouse-border)] p-0">
                  <li v-for="(_, playerIndex) in team.golferIdsInTeam" :key="playerIndex" class="p-2.5">
                    <select v-model="team.golferIdsInTeam[playerIndex]" class="select-augusta py-1.5 text-sm">
                      <option value="">-- Select Player --</option>
                      <option
                        v-for="golfer in availableOptionsFor(team.golferIdsInTeam[playerIndex])"
                        :key="golfer.golferId"
                        :value="golfer.golferId"
                      >
                        {{ golfer.fullName }}
                      </option>
                    </select>
                  </li>
                </ul>
              </div>
            </div>
            <div v-else class="py-6 text-center text-sm text-slate-500">
              Select at least 6 players and click "Prepare Team Slots".
            </div>
          </div>
        </div>

        <div v-if="errorMessage" class="alert-augusta-danger mb-4">{{ errorMessage }}</div>

        <button
          type="button"
          class="btn-augusta btn-augusta-lg w-full rounded-full"
          :disabled="!isFormValid || isSubmitting"
          @click="handleCreateRound"
        >
          <span v-if="isSubmitting" class="spinner-augusta spinner-augusta-sm"></span>
          <Flag v-else class="h-5 w-5" />
          <span>Create Round</span>
        </button>
      </div>
    </div>

    <AddMembersModal
      v-if="selectedGroupId"
      ref="addMembersModalRef"
      :group-id="selectedGroupId"
      :current-group-members="groupMembers"
      @members-added="handleMembersAdded"
    />
  </div>
</template>
