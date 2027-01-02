<script setup lang="ts">
import { ChevronLeft, ChevronRight } from '@lucide/vue';

defineProps<{
  currentPage: number;
  totalPages: number;
  totalItems: number;
  rangeStart: number;
  rangeEnd: number;
}>();

const emit = defineEmits<{ (e: 'update:currentPage', page: number): void }>();
</script>

<template>
  <div
    v-if="totalPages > 1"
    class="mt-2 flex flex-wrap items-center justify-between gap-2 border-t border-[var(--clubhouse-border)] pt-3 text-sm text-[var(--clubhouse-muted)]"
  >
    <span class="tabular-nums">Showing {{ rangeStart }}–{{ rangeEnd }} of {{ totalItems }}</span>
    <div class="flex items-center gap-2">
      <button
        type="button"
        class="btn-augusta-outline btn-augusta-sm"
        :disabled="currentPage <= 1"
        @click="emit('update:currentPage', currentPage - 1)"
      >
        <ChevronLeft class="h-4 w-4" />
        <span>Prev</span>
      </button>
      <span class="px-2 font-medium text-[var(--clubhouse-ink)] tabular-nums">
        Page {{ currentPage }} of {{ totalPages }}
      </span>
      <button
        type="button"
        class="btn-augusta-outline btn-augusta-sm"
        :disabled="currentPage >= totalPages"
        @click="emit('update:currentPage', currentPage + 1)"
      >
        <span>Next</span>
        <ChevronRight class="h-4 w-4" />
      </button>
    </div>
  </div>
</template>
