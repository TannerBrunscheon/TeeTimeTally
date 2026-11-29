<script setup lang="ts">
import { ref } from 'vue';
import * as golfersApi from '@/api/golfers';
import { getErrorMessage } from '@/lib/api';
import type { Golfer } from '@/models';

const emit = defineEmits<{ (e: 'golferCreated', golfer: Golfer): void; (e: 'close'): void }>();

const isOpen = ref(false);
const fullName = ref('');
const email = ref('');
const isCreating = ref(false);
const error = ref<string | null>(null);

async function handleCreate() {
  if (!fullName.value.trim() || !email.value.trim()) {
    error.value = 'Full name and email are required.';
    return;
  }

  isCreating.value = true;
  error.value = null;
  try {
    const created = await golfersApi.createGolfer({
      fullName: fullName.value.trim(),
      email: email.value.trim(),
    });
    emit('golferCreated', created);
    closeModal();
  } catch (err) {
    error.value = getErrorMessage(err, 'Failed to create golfer.');
  } finally {
    isCreating.value = false;
  }
}

function openModal() {
  fullName.value = '';
  email.value = '';
  error.value = null;
  isOpen.value = true;
}

function closeModal() {
  isOpen.value = false;
  emit('close');
}

defineExpose({ openModal, closeModal });
</script>

<template>
  <div v-if="isOpen" class="modal fade show d-block" tabindex="-1" style="background: rgba(0,0,0,0.55); z-index: 1060;">
    <div class="modal-dialog modal-dialog-centered">
      <div class="modal-content">
        <div class="modal-header" style="background-color: var(--augusta-pine); color: #fff;">
          <h5 class="modal-title">Create New Golfer</h5>
          <button type="button" class="btn-close btn-close-white" @click="closeModal"></button>
        </div>
        <form @submit.prevent="handleCreate">
          <div class="modal-body">
            <div class="mb-3">
              <label for="newGolferName" class="form-label fw-semibold">Full Name <span class="text-danger">*</span></label>
              <input id="newGolferName" v-model.trim="fullName" type="text" class="form-control" required />
            </div>
            <div class="mb-3">
              <label for="newGolferEmail" class="form-label fw-semibold">Email <span class="text-danger">*</span></label>
              <input id="newGolferEmail" v-model.trim="email" type="email" class="form-control" required />
            </div>
            <div v-if="error" class="alert alert-danger py-2 small mb-0">{{ error }}</div>
          </div>
          <div class="modal-footer">
            <button type="button" class="btn btn-outline-secondary rounded-pill" @click="closeModal">Cancel</button>
            <button type="submit" class="btn btn-primary rounded-pill px-4" :disabled="isCreating">
              <span v-if="isCreating" class="spinner-border spinner-border-sm me-1"></span>
              {{ isCreating ? 'Creating...' : 'Create Golfer' }}
            </button>
          </div>
        </form>
      </div>
    </div>
  </div>
</template>
