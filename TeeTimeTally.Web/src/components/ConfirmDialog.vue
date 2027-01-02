<script setup lang="ts">
import { ref, useId } from 'vue';
import { X } from '@lucide/vue';

export interface ConfirmDialogOptions {
  title: string;
  message: string;
  confirmLabel?: string;
  cancelLabel?: string;
  destructive?: boolean;
}

const dialogRef = ref<HTMLDialogElement | null>(null);
const cancelButtonRef = ref<HTMLButtonElement | null>(null);
const titleId = useId();

const title = ref('Confirm');
const message = ref('');
const confirmLabel = ref('Confirm');
const cancelLabel = ref('Cancel');
const destructive = ref(false);

let resolver: ((confirmed: boolean) => void) | null = null;

function ask(options: ConfirmDialogOptions): Promise<boolean> {
  title.value = options.title;
  message.value = options.message;
  confirmLabel.value = options.confirmLabel ?? 'Confirm';
  cancelLabel.value = options.cancelLabel ?? 'Cancel';
  destructive.value = options.destructive ?? false;

  if (resolver) {
    resolver(false);
    resolver = null;
  }

  dialogRef.value?.showModal();
  if (destructive.value) {
    cancelButtonRef.value?.focus();
  }

  return new Promise<boolean>((resolve) => {
    resolver = resolve;
  });
}

function finish(confirmed: boolean) {
  dialogRef.value?.close();
  if (resolver) {
    const done = resolver;
    resolver = null;
    done(confirmed);
  }
}

function handleBackdropClick(event: MouseEvent) {
  if (event.target === dialogRef.value) {
    finish(false);
  }
}

defineExpose({ ask });
</script>

<template>
  <dialog
    ref="dialogRef"
    class="dialog-augusta"
    :aria-labelledby="titleId"
    closedby="any"
    @cancel.prevent="finish(false)"
    @click="handleBackdropClick"
  >
    <div
      class="flex items-center justify-between border-b px-5 py-3"
      :class="destructive ? 'border-red-600 bg-red-600 text-white' : 'border-[var(--clubhouse-border)] bg-[var(--clubhouse-surface)] text-[var(--clubhouse-ink)]'"
    >
      <h3 :id="titleId" class="m-0 font-serif text-lg font-bold" :class="destructive ? 'text-white' : 'text-[var(--clubhouse-ink)]'">{{ title }}</h3>
      <button
        type="button"
        class="cursor-pointer border-0 bg-transparent p-1"
        :class="destructive ? 'text-white' : 'text-[var(--clubhouse-muted)] hover:text-[var(--clubhouse-ink)]'"
        aria-label="Close"
        @click="finish(false)"
      >
        <X class="h-5 w-5" />
      </button>
    </div>

    <p class="m-0 p-5 text-sm text-[var(--clubhouse-ink)]">{{ message }}</p>

    <div class="flex justify-end gap-2 border-t border-[var(--clubhouse-border)] px-5 py-3">
      <button
        ref="cancelButtonRef"
        type="button"
        class="btn-augusta-secondary px-4"
        :autofocus="destructive"
        @click="finish(false)"
      >
        {{ cancelLabel }}
      </button>
      <button
        type="button"
        class="px-4"
        :class="destructive ? 'btn-augusta-danger' : 'btn-augusta'"
        @click="finish(true)"
      >
        {{ confirmLabel }}
      </button>
    </div>
  </dialog>
</template>
