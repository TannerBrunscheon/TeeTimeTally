<script setup lang="ts">
import { ref } from 'vue';
import { X } from '@lucide/vue';
import * as golfersApi from '@/api/golfers';
import { getErrorMessage } from '@/lib/api';
import type { Golfer } from '@/models';

const emit = defineEmits<{ (e: 'golferCreated', golfer: Golfer): void; (e: 'close'): void }>();

const dialogRef = ref<HTMLDialogElement | null>(null);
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
  dialogRef.value?.showModal();
}

function closeModal() {
  dialogRef.value?.close();
  emit('close');
}

function handleBackdropClick(event: MouseEvent) {
  if (event.target === dialogRef.value) {
    closeModal();
  }
}

defineExpose({ openModal, closeModal });
</script>

<template>
  <dialog
    ref="dialogRef"
    class="dialog-augusta"
    closedby="any"
    @cancel.prevent="closeModal"
    @click="handleBackdropClick"
  >
    <div class="flex items-center justify-between border-b border-[var(--clubhouse-border)] bg-[var(--clubhouse-surface)] px-5 py-3 text-[var(--clubhouse-ink)]">
      <h3 class="m-0 font-serif text-lg font-bold">Create New Golfer</h3>
      <button type="button" class="cursor-pointer border-0 bg-transparent p-1 text-[var(--clubhouse-muted)] hover:text-[var(--clubhouse-ink)]" aria-label="Close" @click="closeModal">
        <X class="h-5 w-5" />
      </button>
    </div>
    <form @submit.prevent="handleCreate">
      <div class="p-5">
        <div class="mb-4">
          <label for="newGolferName" class="label-augusta">Full Name <span class="text-[var(--clubhouse-danger-text)]">*</span></label>
          <input id="newGolferName" v-model.trim="fullName" type="text" autocomplete="name" class="input-augusta" required />
        </div>
        <div class="mb-2">
          <label for="newGolferEmail" class="label-augusta">Email <span class="text-[var(--clubhouse-danger-text)]">*</span></label>
          <input id="newGolferEmail" v-model.trim="email" type="email" autocomplete="email" class="input-augusta" required />
        </div>
        <div v-if="error" class="alert-augusta-danger mt-3 py-2 text-sm">{{ error }}</div>
      </div>
      <div class="flex justify-end gap-2 border-t border-[var(--clubhouse-border)] px-5 py-3">
        <button type="button" class="btn-augusta-secondary px-4" @click="closeModal">Cancel</button>
        <button type="submit" class="btn-augusta px-5" :disabled="isCreating">
          <span v-if="isCreating" class="spinner-augusta spinner-augusta-sm"></span>
          <span>{{ isCreating ? 'Creating...' : 'Create Golfer' }}</span>
        </button>
      </div>
    </form>
  </dialog>
</template>
