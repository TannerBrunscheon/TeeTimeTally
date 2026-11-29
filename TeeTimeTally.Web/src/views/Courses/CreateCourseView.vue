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
  <div class="row justify-content-center">
    <div class="col-md-8 col-lg-6">
      <div class="card shadow-sm">
        <div class="card-header py-3">
          <h4 class="mb-0">Create New Golf Course</h4>
        </div>
        <div class="card-body p-4">
          <form @submit.prevent="handleSubmit">
            <div class="mb-3">
              <label for="courseName" class="form-label fw-semibold">Course Name <span class="text-danger">*</span></label>
              <input
                id="courseName"
                v-model.trim="courseName"
                type="text"
                class="form-control"
                required
                placeholder="e.g., Augusta National Golf Club"
              />
            </div>

            <div class="mb-3">
              <label for="cthHoleNumber" class="form-label fw-semibold">
                Closest to the Hole (CTH) # <span class="text-danger">*</span>
              </label>
              <input
                id="cthHoleNumber"
                v-model.number="cthHoleNumber"
                type="number"
                class="form-control"
                required
                min="1"
                max="18"
                placeholder="1–18"
              />
              <div class="form-text">The designated par-3 hole number for the CTH contest.</div>
            </div>

            <div v-if="error" class="alert alert-danger">{{ error }}</div>

            <div class="d-flex justify-content-end gap-2 mt-4">
              <button type="button" class="btn btn-outline-secondary rounded-pill px-4" @click="router.back()">
                Cancel
              </button>
              <button type="submit" class="btn btn-primary rounded-pill px-4" :disabled="!isFormValid || isSubmitting">
                <span v-if="isSubmitting" class="spinner-border spinner-border-sm me-2"></span>
                {{ isSubmitting ? 'Creating...' : 'Create Course' }}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  </div>
</template>
