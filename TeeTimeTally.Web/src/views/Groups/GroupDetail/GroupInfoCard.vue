<script setup lang="ts">
import { ref, watch, computed } from 'vue';
import * as groupsApi from '@/api/groups';
import * as coursesApi from '@/api/courses';
import { useCurrentUserStore } from '@/stores/currentUser';
import { getErrorMessage } from '@/lib/api';
import { formatDate } from '@/lib/format';
import type { Group, Course } from '@/models';

const props = defineProps<{
  group: Group;
  defaultCourseName: string;
}>();

const emit = defineEmits<{ (e: 'groupUpdated'): void }>();

const currentUser = useCurrentUserStore();

const isEditing = ref(false);
const isSaving = ref(false);
const saveError = ref<string | null>(null);
const newGroupName = ref('');
const newDefaultCourseId = ref<string | null>(null);
const availableCourses = ref<Course[]>([]);

const canEditGroup = computed(() => currentUser.isScorerFor(props.group.id));

watch(
  () => props.group,
  (g) => {
    if (!isEditing.value) {
      newGroupName.value = g.name;
      newDefaultCourseId.value = g.defaultCourseId;
    }
  },
  { immediate: true },
);

async function loadCoursesForDropdown() {
  try {
    availableCourses.value = await coursesApi.searchCourses({ limit: 100 });
  } catch {
    availableCourses.value = [];
  }
}

function startEditing() {
  newGroupName.value = props.group.name;
  newDefaultCourseId.value = props.group.defaultCourseId;
  saveError.value = null;
  isEditing.value = true;
  loadCoursesForDropdown();
}

async function saveChanges() {
  isSaving.value = true;
  saveError.value = null;
  try {
    await groupsApi.updateGroup(props.group.id, {
      name: newGroupName.value.trim(),
      defaultCourseId: newDefaultCourseId.value || null,
    });
    isEditing.value = false;
    emit('groupUpdated');
  } catch (err) {
    saveError.value = getErrorMessage(err, 'Failed to update group.');
  } finally {
    isSaving.value = false;
  }
}

function cancelEditing() {
  isEditing.value = false;
  saveError.value = null;
  newGroupName.value = props.group.name;
  newDefaultCourseId.value = props.group.defaultCourseId;
}
</script>

<template>
  <div class="card shadow-sm mb-4">
    <div class="card-header d-flex justify-content-between align-items-center">
      <span><i class="bi bi-info-circle me-2"></i>Group Information</span>
      <button v-if="!isEditing && canEditGroup" class="btn btn-sm btn-light rounded-pill px-3" @click="startEditing">
        <i class="bi bi-pencil me-1"></i>Edit
      </button>
    </div>
    <div class="card-body">
      <div v-if="!isEditing" class="row g-2">
        <div class="col-md-6">
          <p class="mb-2"><strong>Name:</strong> {{ props.group.name }}</p>
          <p class="mb-0"><strong>Default Course:</strong> {{ props.defaultCourseName }}</p>
        </div>
        <div class="col-md-6">
          <p class="mb-2"><strong>Created:</strong> {{ formatDate(props.group.createdAt) }}</p>
          <p class="mb-0"><strong>Updated:</strong> {{ new Date(props.group.updatedAt).toLocaleString() }}</p>
        </div>
      </div>

      <form v-else @submit.prevent="saveChanges">
        <div class="mb-3">
          <label for="editGroupName" class="form-label fw-semibold">Group Name</label>
          <input id="editGroupName" v-model="newGroupName" type="text" class="form-control" required />
        </div>
        <div class="mb-3">
          <label for="editDefaultCourse" class="form-label fw-semibold">Default Course</label>
          <select id="editDefaultCourse" v-model="newDefaultCourseId" class="form-select">
            <option :value="null">None</option>
            <option v-for="course in availableCourses" :key="course.id" :value="course.id">
              {{ course.name }}
            </option>
          </select>
        </div>
        <div v-if="saveError" class="alert alert-danger">{{ saveError }}</div>
        <div class="d-flex justify-content-end gap-2">
          <button type="button" class="btn btn-outline-secondary rounded-pill px-3" @click="cancelEditing">Cancel</button>
          <button type="submit" class="btn btn-primary rounded-pill px-3" :disabled="isSaving">
            <span v-if="isSaving" class="spinner-border spinner-border-sm me-1"></span>Save Changes
          </button>
        </div>
      </form>
    </div>
  </div>
</template>
