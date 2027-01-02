<script setup lang="ts">
import { ref, onMounted, watch } from 'vue';
import { RouterLink } from 'vue-router';
import { ArrowLeft } from '@lucide/vue';
import * as coursesApi from '@/api/courses';
import { getErrorMessage } from '@/lib/api';
import { formatDate } from '@/lib/format';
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

onMounted(loadCourse);
watch(() => props.courseId, loadCourse);
</script>

<template>
  <div class="mb-8">
    <div v-if="isLoading" class="flex justify-center py-10">
      <span class="spinner-augusta" role="status"></span>
    </div>

    <div v-else-if="error" class="alert-augusta-danger">
      <p class="m-0 mb-2">{{ error }}</p>
      <RouterLink :to="{ name: 'courses-index' }" class="btn-augusta-secondary btn-augusta-sm">
        Back to Courses
      </RouterLink>
    </div>

    <div v-else-if="course" class="card-augusta">
      <div class="card-augusta-header py-3.5">
        <h1 class="m-0 text-2xl font-bold text-[var(--clubhouse-ink)]">{{ course.name }}</h1>
        <RouterLink :to="{ name: 'courses-index' }" class="btn-augusta-outline btn-augusta-sm px-3">
          <ArrowLeft class="h-4 w-4" />
          <span>All Courses</span>
        </RouterLink>
      </div>
      <div class="card-augusta-body p-6">
        <div class="grid grid-cols-1 gap-4 md:grid-cols-2">
          <div class="space-y-2 text-sm">
            <p class="m-0"><strong>Course Name:</strong> {{ course.name }}</p>
            <p class="m-0"><strong>CTH Contest Hole:</strong> <span class="ml-1 tabular-nums">Hole {{ course.cthHoleNumber }}</span></p>
          </div>
          <div class="space-y-2 text-sm">
            <p class="m-0"><strong>Created:</strong> {{ formatDate(course.createdAt) }}</p>
            <p class="m-0"><strong>Updated:</strong> {{ formatDate(course.updatedAt) }}</p>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
