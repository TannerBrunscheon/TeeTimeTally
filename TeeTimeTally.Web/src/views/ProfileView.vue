<script setup lang="ts">
import { ref, computed, watchEffect } from 'vue';
import { useCurrentUserStore } from '@/stores/currentUser';
import { getErrorMessage } from '@/lib/api';
import { formatDate } from '@/lib/format';

const currentUser = useCurrentUserStore();
const user = computed(() => currentUser.profile);

const editableFullName = ref('');
const statusMessage = ref('');
const statusType = ref<'success' | 'error' | ''>('');

watchEffect(() => {
  editableFullName.value = user.value?.fullName ?? '';
});

const isNameChanged = computed(() => {
  if (!user.value) return false;
  const trimmed = editableFullName.value.trim();
  return trimmed.length > 0 && trimmed !== user.value.fullName.trim();
});

const formattedCreatedAt = computed(() =>
  formatDate(user.value?.createdAt, { year: 'numeric', month: 'long', day: 'numeric' }),
);

async function handleProfileUpdate() {
  if (!isNameChanged.value) return;
  statusMessage.value = '';
  statusType.value = '';

  try {
    await currentUser.updateFullName(editableFullName.value.trim());
    statusMessage.value = 'Profile updated successfully!';
    statusType.value = 'success';
  } catch (err) {
    statusMessage.value = getErrorMessage(err, 'Failed to update profile.');
    statusType.value = 'error';
  }
}
</script>

<template>
  <section class="py-2">
    <div v-if="currentUser.isLoading" class="flex justify-center py-10">
      <span class="spinner-augusta" role="status"></span>
    </div>

    <div v-else-if="user" class="mx-auto max-w-2xl">
      <div class="card-augusta">
        <div class="card-augusta-header py-3.5">
          <h2 class="m-0 text-xl font-bold text-white">Your Profile</h2>
          <img
            v-if="currentUser.profileImage"
            :src="currentUser.profileImage"
            alt="Profile"
            width="40"
            height="40"
            decoding="async"
            class="h-10 w-10 rounded-full object-cover"
            style="border: 2px solid var(--masters-gold);"
          />
          <div
            v-else
            class="badge-gold flex h-10 w-10 items-center justify-center rounded-full p-0 text-lg"
          >
            {{ user.fullName.charAt(0).toUpperCase() }}
          </div>
        </div>

        <div class="card-augusta-body p-6">
          <form @submit.prevent="handleProfileUpdate">
            <div class="mb-4 grid grid-cols-1 items-center gap-2 sm:grid-cols-4">
              <label for="fullNameInput" class="label-augusta m-0">Full Name</label>
              <div class="sm:col-span-3">
                <input
                  id="fullNameInput"
                  v-model="editableFullName"
                  type="text"
                  autocomplete="name"
                  class="input-augusta"
                  :disabled="currentUser.isUpdatingProfile"
                  required
                />
              </div>
            </div>

            <dl class="m-0 space-y-4">
              <div class="grid grid-cols-1 gap-2 sm:grid-cols-4">
                <dt class="label-augusta m-0">Email</dt>
                <dd class="m-0 text-sm text-[var(--clubhouse-ink)] sm:col-span-3">{{ user.email }}</dd>
              </div>

              <div class="grid grid-cols-1 gap-2 sm:grid-cols-4">
                <dt class="label-augusta m-0">Role</dt>
                <dd class="m-0 text-sm text-[var(--clubhouse-ink)] sm:col-span-3">
                  <span v-if="user.isSystemAdmin">System Admin</span>
                  <span v-else-if="user.scorerGroupIds.length > 0">
                    Group Scorer ({{ user.scorerGroupIds.length }} group{{ user.scorerGroupIds.length === 1 ? '' : 's' }})
                  </span>
                  <span v-else>Standard User</span>
                </dd>
              </div>

              <div class="grid grid-cols-1 gap-2 sm:grid-cols-4">
                <dt class="label-augusta m-0">Joined</dt>
                <dd class="m-0 text-sm text-[var(--clubhouse-ink)] sm:col-span-3">{{ formattedCreatedAt }}</dd>
              </div>
            </dl>

            <hr class="my-5 border-0 border-t border-[var(--clubhouse-border)]" />

            <div class="flex justify-end">
              <button
                type="submit"
                class="btn-augusta rounded-full px-6"
                :disabled="!isNameChanged || currentUser.isUpdatingProfile"
              >
                <span v-if="currentUser.isUpdatingProfile" class="spinner-augusta spinner-augusta-sm"></span>
                <span>{{ currentUser.isUpdatingProfile ? 'Saving...' : 'Save Changes' }}</span>
              </button>
            </div>

            <div
              v-if="statusMessage"
              :class="['mt-4', statusType === 'success' ? 'alert-augusta-success' : 'alert-augusta-danger']"
            >
              {{ statusMessage }}
            </div>
          </form>
        </div>
      </div>
    </div>
  </section>
</template>
