<script setup lang="ts">
import { ref, onMounted, watch } from 'vue';
import { RouterLink } from 'vue-router';
import * as coursesApi from '@/api/courses';
import { getErrorMessage } from '@/lib/api';
import type { Course } from '@/models';

const props = defineProps<{ courseId: string }>();

const course = ref<Course | null>(null);
const isLoading = ref(false);
const error = ref<string | null>(null);

async function loadCourse() {
  isLoading.value = true;
  error.value = null;
  try {
    course.value = await coursesApi.getCourseById(props.courseId);
  } catch (err) {
    error.value = getErrorMessage(err, 'Failed to load course details.');
    course.value = null;
  } finally {
    isLoading.value = false;
  }
}

function formatDate(dateString?: string | null) {
  return dateString
    ? new Date(dateString).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })
    : 'N/A';
}

onMounted(loadCourse);
watch(() => props.courseId, loadCourse);
</script>

<template>
  <div class="mb-5">
    <div v-if="isLoading" class="text-center my-5">
      <div class="spinner-border text-primary" role="status"></div>
    </div>

    <div v-else-if="error" class="alert alert-danger">
      <p class="mb-2">{{ error }}</p>
      <RouterLink :to="{ name: 'courses-index' }" class="btn btn-sm btn-secondary">Back to Courses</RouterLink>
    </div>

    <div v-else-if="course" class="card shadow-sm">
      <div class="card-header d-flex justify-content-between align-items-center py-3">
        <h1 class="mb-0 h3">{{ course.name }}</h1>
        <RouterLink :to="{ name: 'courses-index' }" class="btn btn-light btn-sm rounded-pill">
          <i class="bi bi-arrow-left me-1"></i>All Courses
        </RouterLink>
      </div>
      <div class="card-body p-4">
        <div class="row g-3">
          <div class="col-md-6">
            <p class="mb-2"><strong>Course Name:</strong> {{ course.name }}</p>
            <p class="mb-0">
              <strong>CTH Contest Hole:</strong>
              <span class="badge badge-gold ms-2">Hole {{ course.cthHoleNumber }}</span>
            </p>
          </div>
          <div class="col-md-6">
            <p class="mb-2"><strong>Created:</strong> {{ formatDate(course.createdAt) }}</p>
            <p class="mb-0"><strong>Updated:</strong> {{ formatDate(course.updatedAt) }}</p>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
