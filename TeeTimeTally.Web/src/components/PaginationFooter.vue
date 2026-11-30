<script setup lang="ts">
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
    class="d-flex flex-wrap justify-content-between align-items-center gap-2 pt-3 mt-2 border-top small text-muted"
  >
    <span class="tabular-nums">Showing {{ rangeStart }}–{{ rangeEnd }} of {{ totalItems }}</span>
    <div class="d-flex align-items-center gap-2">
      <button
        type="button"
        class="btn btn-sm btn-outline-primary"
        :disabled="currentPage <= 1"
        @click="emit('update:currentPage', currentPage - 1)"
      >
        <i class="bi bi-chevron-left"></i> Prev
      </button>
      <span class="px-2 fw-medium text-dark tabular-nums">
        Page {{ currentPage }} of {{ totalPages }}
      </span>
      <button
        type="button"
        class="btn btn-sm btn-outline-primary"
        :disabled="currentPage >= totalPages"
        @click="emit('update:currentPage', currentPage + 1)"
      >
        Next <i class="bi bi-chevron-right"></i>
      </button>
    </div>
  </div>
</template>
