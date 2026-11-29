<script setup lang="ts">
import { ref, onMounted } from 'vue';
import { RouterLink } from 'vue-router';
import { useCurrentUserStore } from '@/stores/currentUser';
import * as coursesApi from '@/api/courses';
import { getErrorMessage } from '@/lib/api';
import type { Course } from '@/models';

const currentUser = useCurrentUserStore();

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
  if (!window.confirm(`Delete "${course.name}"? This cannot be undone.`)) return;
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

function formatDate(dateString?: string | null) {
  return dateString ? new Date(dateString).toLocaleDateString() : 'N/A';
}

onMounted(fetchCourses);
</script>

<template>
  <div class="mb-5">
    <div class="d-flex justify-content-between align-items-center mb-3">
      <h1 class="mb-0">Golf Courses</h1>
      <RouterLink v-if="currentUser.isAdmin" :to="{ name: 'create-course' }" class="btn btn-primary rounded-pill">
        <i class="bi bi-plus-circle me-1"></i>New Course
      </RouterLink>
    </div>

    <div class="card shadow-sm">
      <div class="card-body">
        <form @submit.prevent="fetchCourses" class="mb-3">
          <div class="input-group">
            <input
              v-model="searchTerm"
              type="text"
              class="form-control"
              placeholder="Search courses by name..."
            />
            <button class="btn btn-outline-primary" type="submit">
              <i class="bi bi-search me-1"></i>Search
            </button>
          </div>
        </form>

        <div v-if="isLoading" class="text-center my-5">
          <div class="spinner-border text-primary" role="status"></div>
        </div>

        <div v-else-if="error" class="alert alert-danger">{{ error }}</div>

        <div v-else-if="courses.length === 0" class="alert alert-light border text-center">
          No courses found.
          <RouterLink v-if="currentUser.isAdmin && !searchTerm" :to="{ name: 'create-course' }" class="ms-1">
            Create the first one
          </RouterLink>
        </div>

        <div v-else class="table-responsive">
          <table class="table table-hover align-middle mb-0">
            <thead>
              <tr>
                <th>Name</th>
                <th class="text-center">CTH Hole</th>
                <th>Created</th>
                <th>Updated</th>
                <th v-if="currentUser.isAdmin" class="text-end">Actions</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="course in courses" :key="course.id">
                <td class="fw-medium">
                  <RouterLink :to="{ name: 'course-overview', params: { courseId: course.id } }">
                    {{ course.name }}
                  </RouterLink>
                </td>
                <td class="text-center tabular-nums">
                  <span class="badge badge-gold">Hole {{ course.cthHoleNumber }}</span>
                </td>
                <td>{{ formatDate(course.createdAt) }}</td>
                <td>{{ formatDate(course.updatedAt) }}</td>
                <td v-if="currentUser.isAdmin" class="text-end">
                  <button
                    class="btn btn-sm btn-outline-danger rounded-pill"
                    :disabled="deletingId === course.id"
                    title="Delete Course"
                    @click="handleDeleteCourse(course)"
                  >
                    <i class="bi bi-trash"></i>
                  </button>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  </div>
</template>
