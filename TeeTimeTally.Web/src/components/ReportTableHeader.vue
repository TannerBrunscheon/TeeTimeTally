<script setup lang="ts">
import { computed } from 'vue';

const props = defineProps<{
  label: string;
  sortKey: string;
  sortBy: string;
  sortDir: 'asc' | 'desc';
  toggleSort: (k: string) => void;
  cellClass?: string;
}>();

const isSorted = computed(() => props.sortBy === props.sortKey);
const ariaSort = computed<'ascending' | 'descending' | undefined>(() => {
  if (!isSorted.value) return undefined;
  return props.sortDir === 'asc' ? 'ascending' : 'descending';
});

function onClick() {
  props.toggleSort(props.sortKey);
}
</script>

<template>
  <th scope="col" :class="props.cellClass" :aria-sort="ariaSort">
    <button
      type="button"
      class="inline-flex w-full cursor-pointer items-center gap-1.5 border-0 bg-transparent p-0 text-left font-semibold text-inherit"
      aria-description="Sortable"
      @click="onClick"
    >
      <span>{{ props.label }}</span>
      <span aria-hidden="true" class="text-[0.85em]">
        <span v-if="isSorted">{{ props.sortDir === 'asc' ? '▲' : '▼' }}</span>
        <span v-else class="opacity-30">▲</span>
      </span>
    </button>
  </th>
</template>
