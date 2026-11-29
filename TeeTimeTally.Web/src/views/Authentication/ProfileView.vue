<script setup lang="ts">
import { ref, computed, watchEffect } from 'vue';
import { useCurrentUserStore } from '@/stores/currentUser';
import { getErrorMessage } from '@/lib/api';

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

const formattedCreatedAt = computed(() => {
  if (!user.value?.createdAt) return 'N/A';
  const d = new Date(user.value.createdAt);
  return Number.isNaN(d.getTime())
    ? user.value.createdAt
    : d.toLocaleDateString(undefined, { year: 'numeric', month: 'long', day: 'numeric' });
});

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
    <div v-if="currentUser.isLoading" class="text-center py-5">
      <div class="spinner-border text-primary" role="status"></div>
    </div>

    <div v-else-if="user" class="row justify-content-center">
      <div class="col-md-10 col-lg-8">
        <div class="card shadow-sm">
          <div class="card-header d-flex justify-content-between align-items-center py-3">
            <h2 class="h4 mb-0">Your Profile</h2>
            <img
              v-if="currentUser.profileImage"
              :src="currentUser.profileImage"
              alt="Profile"
              class="rounded-circle"
              style="width: 40px; height: 40px; object-fit: cover; border: 2px solid var(--masters-gold);"
            />
            <div
              v-else
              class="badge-gold d-flex align-items-center justify-content-center rounded-circle"
              style="width: 40px; height: 40px; font-size: 1.15rem;"
            >
              {{ user.fullName.charAt(0).toUpperCase() }}
            </div>
          </div>

          <div class="card-body p-4">
            <form @submit.prevent="handleProfileUpdate">
              <div class="mb-3 row align-items-center">
                <label for="fullNameInput" class="col-sm-3 col-form-label fw-semibold">Full Name</label>
                <div class="col-sm-9">
                  <input
                    id="fullNameInput"
                    v-model="editableFullName"
                    type="text"
                    class="form-control"
                    :disabled="currentUser.isUpdatingProfile"
                    required
                  />
                </div>
              </div>

              <div class="mb-3 row">
                <label class="col-sm-3 col-form-label fw-semibold">Email</label>
                <div class="col-sm-9">
                  <p class="form-control-plaintext mb-0">{{ user.email }}</p>
                </div>
              </div>

              <div class="mb-3 row">
                <label class="col-sm-3 col-form-label fw-semibold">Role</label>
                <div class="col-sm-9 d-flex align-items-center gap-2">
                  <span v-if="user.isSystemAdmin" class="badge badge-gold">System Admin</span>
                  <span v-else-if="user.scorerGroupIds.length > 0" class="badge badge-augusta">
                    Group Scorer ({{ user.scorerGroupIds.length }} group{{ user.scorerGroupIds.length === 1 ? '' : 's' }})
                  </span>
                  <span v-else class="badge bg-secondary">Standard User</span>
                </div>
              </div>

              <div class="mb-3 row">
                <label class="col-sm-3 col-form-label fw-semibold">Joined</label>
                <div class="col-sm-9">
                  <p class="form-control-plaintext mb-0">{{ formattedCreatedAt }}</p>
                </div>
              </div>

              <hr class="my-4" />

              <div class="d-flex justify-content-end">
                <button
                  type="submit"
                  class="btn btn-primary rounded-pill px-4"
                  :disabled="!isNameChanged || currentUser.isUpdatingProfile"
                >
                  <span v-if="currentUser.isUpdatingProfile" class="spinner-border spinner-border-sm me-2"></span>
                  {{ currentUser.isUpdatingProfile ? 'Saving...' : 'Save Changes' }}
                </button>
              </div>

              <div
                v-if="statusMessage"
                :class="['mt-3 mb-0 alert', statusType === 'success' ? 'alert-success' : 'alert-danger']"
              >
                {{ statusMessage }}
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>
