<script setup lang="ts">
import { ref, onMounted } from 'vue';
import { RouterLink } from 'vue-router';
import { PlusCircle, Search, Trash2 } from '@lucide/vue';
import { useCurrentUserStore } from '@/stores/currentUser';
import * as coursesApi from '@/api/courses';
import { getErrorMessage } from '@/lib/api';
import { formatDate } from '@/lib/format';
import type { Course } from '@/models';
import ConfirmDialog from '@/components/ConfirmDialog.vue';

const currentUser = useCurrentUserStore();
const confirmDialogRef = ref<InstanceType<typeof ConfirmDialog> | null>(null);

const courses = ref<Course[]>([]);
const searchTerm = ref('');
const isLoading = ref(false);
const error = ref<string | null>(null);
const deletingId = ref<string | null>(null);

async function fetchCourses() {
  isLoading.value = true;
  error.value = null;
  try {
    courses.value = await coursesApi.searchCourses({
      search: searchTerm.value.trim() || undefined,
      limit: 100,
    });
  } catch (err) {
    error.value = getErrorMessage(err, 'Could not fetch courses.');
    courses.value = [];
  } finally {
    isLoading.value = false;
  }
}

async function handleDeleteCourse(course: Course) {
  const confirmed = await confirmDialogRef.value?.ask({
    title: 'Delete Course',
    message: `Delete "${course.name}"? This cannot be undone.`,
    confirmLabel: 'Delete',
    destructive: true,
  });
  if (!confirmed) return;
  deletingId.value = course.id;
  error.value = null;
  try {
    await coursesApi.deleteCourse(course.id);
    courses.value = courses.value.filter((c) => c.id !== course.id);
  } catch (err) {
    error.value = getErrorMessage(err, 'Failed to delete course.');
  } finally {
    deletingId.value = null;
  }
}

onMounted(fetchCourses);
</script>

<template>
  <div class="mb-8">
    <div class="mb-4 flex flex-wrap items-center justify-between gap-2">
      <h1 class="m-0 text-3xl font-bold text-[var(--clubhouse-ink)]">Golf Courses</h1>
      <RouterLink v-if="currentUser.isAdmin" :to="{ name: 'create-course' }" class="btn-augusta rounded-full px-4">
        <PlusCircle class="h-4 w-4" />
        <span>New Course</span>
      </RouterLink>
    </div>

    <div class="card-augusta">
      <div class="card-augusta-body">
        <form class="mb-4 flex gap-2" @submit.prevent="fetchCourses">
          <input
            v-model="searchTerm"
            type="text"
            class="input-augusta flex-1"
            placeholder="Search courses by name..."
          />
          <button type="submit" class="btn-augusta-outline">
            <Search class="h-4 w-4" />
            <span>Search</span>
          </button>
        </form>

        <div v-if="isLoading" class="flex justify-center py-10">
          <span class="spinner-augusta" role="status"></span>
        </div>

        <div v-else-if="error" class="alert-augusta-danger">{{ error }}</div>

        <div v-else-if="courses.length === 0" class="rounded-lg border border-[var(--clubhouse-border)] py-8 text-center text-slate-600">
          No courses found.
          <RouterLink v-if="currentUser.isAdmin && !searchTerm" :to="{ name: 'create-course' }" class="ml-1 text-[var(--augusta-green)]">
            Create the first one
          </RouterLink>
        </div>

        <div v-else class="overflow-x-auto">
          <table class="table-augusta">
            <thead>
              <tr>
                <th>Name</th>
                <th class="text-center">CTH Hole</th>
                <th>Created</th>
                <th>Updated</th>
                <th v-if="currentUser.isAdmin" class="text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="course in courses" :key="course.id">
                <td class="font-medium">
                  <RouterLink
                    :to="{ name: 'course-overview', params: { courseId: course.id } }"
                    class="text-[var(--augusta-green)] hover:underline"
                  >
                    {{ course.name }}
                  </RouterLink>
                </td>
                <td class="text-center tabular-nums">Hole {{ course.cthHoleNumber }}</td>
                <td>{{ formatDate(course.createdAt) }}</td>
                <td>{{ formatDate(course.updatedAt) }}</td>
                <td v-if="currentUser.isAdmin" class="text-right">
                  <button
                    type="button"
                    class="btn-augusta-danger-outline btn-augusta-sm rounded-full"
                    :disabled="deletingId === course.id"
                    title="Delete Course"
                    @click="handleDeleteCourse(course)"
                  >
                    <Trash2 class="h-4 w-4" />
                  </button>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>

    <ConfirmDialog ref="confirmDialogRef" />
  </div>
</template>
