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
  <div class="row justify-content-center mb-5">
    <div class="col-md-9 col-lg-7">
      <div class="card shadow-sm">
        <div class="card-header py-3">
          <h4 class="mb-0">Create New Group</h4>
        </div>
        <div class="card-body p-4">
          <form @submit.prevent="handleSubmit">
            <div class="mb-3">
              <label for="groupName" class="form-label fw-semibold">Group Name <span class="text-danger">*</span></label>
              <input id="groupName" v-model.trim="groupName" type="text" class="form-control" required />
            </div>

            <div class="mb-3">
              <label for="defaultCourse" class="form-label fw-semibold">Default Course (Optional)</label>
              <select id="defaultCourse" v-model="defaultCourseId" class="form-select">
                <option :value="null">None</option>
                <option v-if="isLoadingCourses" disabled>Loading courses...</option>
                <option v-for="course in availableCourses" :key="course.id" :value="course.id">
                  {{ course.name }}
                </option>
              </select>
            </div>

            <div class="mb-3 form-check">
              <input id="includeFinancials" v-model="includeFinancials" type="checkbox" class="form-check-input" />
              <label class="form-check-label" for="includeFinancials">Include Initial Financial Configuration</label>
            </div>

            <div v-if="includeFinancials" class="mb-3">
              <FinancialEditorCard
                mode="createForm"
                :initial-values-for-create="defaultFinancialsForCreate"
                @config-changed="handleFinancialConfigChange"
              />
            </div>

            <div v-if="submissionError" class="alert alert-danger mt-3">{{ submissionError }}</div>

            <div class="d-flex justify-content-end gap-2 mt-4">
              <button type="button" class="btn btn-outline-secondary rounded-pill px-4" @click="router.back()">
                Cancel
              </button>
              <button type="submit" class="btn btn-primary rounded-pill px-4" :disabled="!canSubmit">
                <span v-if="isSubmitting" class="spinner-border spinner-border-sm me-2"></span>
                {{ isSubmitting ? 'Creating...' : 'Create Group' }}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  </div>
</template>
