<script setup lang="ts">
import { ref, onMounted, computed, watch } from 'vue';
import { useRouter } from 'vue-router';
import * as groupsApi from '@/api/groups';
import * as coursesApi from '@/api/courses';
import { useCurrentUserStore } from '@/stores/currentUser';
import { getErrorMessage } from '@/lib/api';
import type { CourseSummary, CreateGroupFinancialConfigurationInputDTO } from '@/models';
import FinancialEditorCard from './GroupDetail/FinancialEditorCard.vue';

const router = useRouter();
const currentUser = useCurrentUserStore();

const groupName = ref('');
const defaultCourseId = ref<string | null>(null);
const includeFinancials = ref(false);

const currentFinancialInput = ref<CreateGroupFinancialConfigurationInputDTO | null>(null);
const financialValidationStatus = ref<{
  isValidSchema: boolean;
  allSimulationsPassed: boolean;
  isDirty: boolean;
} | null>(null);

const defaultFinancialsForCreate: CreateGroupFinancialConfigurationInputDTO = {
  buyInAmount: 6,
  skinValueFormula: '[roundPlayers] * 0.25',
  cthPayoutFormula: '[roundPlayers] - 1',
};

const availableCourses = ref<CourseSummary[]>([]);
const isLoadingCourses = ref(false);
const isSubmitting = ref(false);
const submissionError = ref<string | null>(null);

const canSubmit = computed(() => {
  if (!groupName.value.trim() || isSubmitting.value) return false;
  if (includeFinancials.value) {
    if (!financialValidationStatus.value?.isValidSchema || !financialValidationStatus.value?.allSimulationsPassed) {
      return false;
    }
    if (financialValidationStatus.value.isDirty) {
      return false;
    }
  }
  return true;
});

onMounted(async () => {
  isLoadingCourses.value = true;
  try {
    availableCourses.value = await coursesApi.searchCourses({ limit: 100 });
  } catch {
    availableCourses.value = [];
  } finally {
    isLoadingCourses.value = false;
  }
});

function handleFinancialConfigChange(payload: {
  data: CreateGroupFinancialConfigurationInputDTO;
  validationStatus: { isValidSchema: boolean; allSimulationsPassed: boolean; isDirty: boolean };
}) {
  currentFinancialInput.value = payload.data;
  financialValidationStatus.value = payload.validationStatus;
}

watch(includeFinancials, (enabled) => {
  if (!enabled) {
    financialValidationStatus.value = null;
    currentFinancialInput.value = null;
  }
});

async function handleSubmit() {
  if (!canSubmit.value) return;
  submissionError.value = null;
  isSubmitting.value = true;
  try {
    const created = await groupsApi.createGroup({
      name: groupName.value.trim(),
      defaultCourseId: defaultCourseId.value || null,
      optionalInitialFinancials: includeFinancials.value ? currentFinancialInput.value : null,
    });
    // Refresh current user so newly auto-assigned scorer membership is immediately reflected
    await currentUser.loadProfile(true);
    router.push({ name: 'group-detail', params: { groupId: created.id } });
  } catch (err) {
    submissionError.value = getErrorMessage(err, 'Failed to create group.');
  } finally {
    isSubmitting.value = false;
  }
}
</script>

<template>
  <div class="mx-auto mb-8 max-w-2xl">
    <div class="card-augusta">
      <div class="card-augusta-header py-3.5">
        <h1 class="m-0 text-xl font-bold text-[var(--clubhouse-ink)]">Create New Group</h1>
      </div>
      <div class="card-augusta-body p-6">
        <form @submit.prevent="handleSubmit">
          <div class="mb-4">
            <label for="groupName" class="label-augusta">Group Name <span class="text-[var(--clubhouse-danger-text)]">*</span></label>
            <input id="groupName" v-model.trim="groupName" type="text" class="input-augusta" required />
          </div>

          <div class="mb-4">
            <label for="defaultCourse" class="label-augusta">Default Course (Optional)</label>
            <select id="defaultCourse" v-model="defaultCourseId" class="select-augusta">
              <option :value="null">None</option>
              <option v-if="isLoadingCourses" disabled>Loading courses...</option>
              <option v-for="course in availableCourses" :key="course.id" :value="course.id">
                {{ course.name }}
              </option>
            </select>
          </div>

          <label class="mb-4 flex cursor-pointer items-center gap-2 text-sm text-[var(--clubhouse-ink)]">
            <input v-model="includeFinancials" type="checkbox" class="h-4 w-4 accent-[var(--augusta-green)]" />
            <span>Include Initial Financial Configuration</span>
          </label>

          <div v-if="includeFinancials" class="mb-4">
            <FinancialEditorCard
              mode="createForm"
              :initial-values-for-create="defaultFinancialsForCreate"
              @config-changed="handleFinancialConfigChange"
            />
          </div>

          <div v-if="submissionError" class="alert-augusta-danger mt-4">{{ submissionError }}</div>

          <div class="mt-6 flex justify-end gap-2">
            <button type="button" class="btn-augusta-secondary px-5" @click="router.back()">
              Cancel
            </button>
            <button type="submit" class="btn-augusta px-5" :disabled="!canSubmit">
              <span v-if="isSubmitting" class="spinner-augusta spinner-augusta-sm"></span>
              <span>{{ isSubmitting ? 'Creating...' : 'Create Group' }}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  </div>
</template>
