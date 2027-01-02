<script setup lang="ts">
import { ref, computed } from 'vue';
import { useRouter } from 'vue-router';
import * as coursesApi from '@/api/courses';
import { getErrorMessage } from '@/lib/api';

const router = useRouter();

const courseName = ref('');
const cthHoleNumber = ref<number | null>(null);
const isSubmitting = ref(false);
const error = ref<string | null>(null);

const isFormValid = computed(
  () =>
    courseName.value.trim().length > 0 &&
    cthHoleNumber.value !== null &&
    cthHoleNumber.value >= 1 &&
    cthHoleNumber.value <= 18,
);

async function handleSubmit() {
  if (!isFormValid.value) return;
  isSubmitting.value = true;
  error.value = null;
  try {
    await coursesApi.createCourse({
      name: courseName.value.trim(),
      cthHoleNumber: cthHoleNumber.value!,
    });
    router.push({ name: 'courses-index' });
  } catch (err) {
    error.value = getErrorMessage(err, 'Failed to create course.');
  } finally {
    isSubmitting.value = false;
  }
}
</script>

<template>
  <div class="mx-auto max-w-xl">
    <div class="card-augusta">
      <div class="card-augusta-header py-3.5">
        <h1 class="m-0 text-xl font-bold text-[var(--clubhouse-ink)]">Create New Golf Course</h1>
      </div>
      <div class="card-augusta-body p-6">
        <form @submit.prevent="handleSubmit">
          <div class="mb-4">
            <label for="courseName" class="label-augusta">
              Course Name <span class="text-[var(--clubhouse-danger-text)]">*</span>
            </label>
            <input
              id="courseName"
              v-model.trim="courseName"
              type="text"
              class="input-augusta"
              required
              placeholder="e.g., Augusta National Golf Club"
            />
          </div>

          <div class="mb-4">
            <label for="cthHoleNumber" class="label-augusta">
              Closest to the Hole (CTH) # <span class="text-[var(--clubhouse-danger-text)]">*</span>
            </label>
            <input
              id="cthHoleNumber"
              v-model.number="cthHoleNumber"
              type="number"
              class="input-augusta"
              required
              min="1"
              max="18"
              placeholder="1–18"
            />
            <p class="mt-1 text-xs text-[var(--clubhouse-muted)]">The designated par-3 hole number for the CTH contest.</p>
          </div>

          <div v-if="error" class="alert-augusta-danger mb-4">{{ error }}</div>

          <div class="mt-6 flex justify-end gap-2">
            <button type="button" class="btn-augusta-secondary px-5" @click="router.back()">
              Cancel
            </button>
            <button type="submit" class="btn-augusta px-5" :disabled="!isFormValid || isSubmitting">
              <span v-if="isSubmitting" class="spinner-augusta spinner-augusta-sm"></span>
              <span>{{ isSubmitting ? 'Creating...' : 'Create Course' }}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  </div>
</template>
