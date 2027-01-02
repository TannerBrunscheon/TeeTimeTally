<script setup lang="ts">
import { ref, watch, computed } from 'vue';
import { Info, Pencil } from '@lucide/vue';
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
  <div class="card-augusta mb-5">
    <div class="card-augusta-header">
      <span class="flex items-center gap-2">
        <Info class="h-4 w-4" />
        <span>Group Information</span>
      </span>
      <button
        v-if="!isEditing && canEditGroup"
        type="button"
        class="btn-augusta-light-outline rounded-full px-3"
        @click="startEditing"
      >
        <Pencil class="h-3.5 w-3.5" />
        <span>Edit</span>
      </button>
    </div>
    <div class="card-augusta-body">
      <div v-if="!isEditing" class="grid grid-cols-1 gap-3 text-sm md:grid-cols-2">
        <div class="space-y-1.5">
          <p class="m-0"><strong>Name:</strong> {{ props.group.name }}</p>
          <p class="m-0"><strong>Default Course:</strong> {{ props.defaultCourseName }}</p>
        </div>
        <div class="space-y-1.5">
          <p class="m-0"><strong>Created:</strong> {{ formatDate(props.group.createdAt) }}</p>
          <p class="m-0"><strong>Updated:</strong> {{ new Date(props.group.updatedAt).toLocaleString() }}</p>
        </div>
      </div>

      <form v-else @submit.prevent="saveChanges">
        <div class="mb-4">
          <label for="editGroupName" class="label-augusta">Group Name</label>
          <input id="editGroupName" v-model="newGroupName" type="text" class="input-augusta" required />
        </div>
        <div class="mb-4">
          <label for="editDefaultCourse" class="label-augusta">Default Course</label>
          <select id="editDefaultCourse" v-model="newDefaultCourseId" class="select-augusta">
            <option :value="null">None</option>
            <option v-for="course in availableCourses" :key="course.id" :value="course.id">
              {{ course.name }}
            </option>
          </select>
        </div>
        <div v-if="saveError" class="alert-augusta-danger mb-4">{{ saveError }}</div>
        <div class="flex justify-end gap-2">
          <button type="button" class="btn-augusta-secondary rounded-full px-4" @click="cancelEditing">Cancel</button>
          <button type="submit" class="btn-augusta rounded-full px-4" :disabled="isSaving">
            <span v-if="isSaving" class="spinner-augusta spinner-augusta-sm"></span>
            <span>Save Changes</span>
          </button>
        </div>
      </form>
    </div>
  </div>
</template>
