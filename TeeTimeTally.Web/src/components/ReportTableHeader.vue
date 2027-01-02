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

function onClick() {
  props.toggleSort(props.sortKey);
}

const ariaSort = computed(() => {
  if (props.sortBy === props.sortKey) return props.sortDir === 'asc' ? 'ascending' : 'descending';
  return 'none';
});
</script>

<template>
  <th
    :class="props.cellClass"
    role="button"
    tabindex="0"
    :aria-label="`Sort by ${props.label}`"
    :aria-sort="ariaSort"
    class="cursor-pointer select-none"
    @click="onClick"
    @keydown.enter.prevent="onClick"
    @keydown.space.prevent="onClick"
  >
    <span>{{ props.label }}</span>
    <span aria-hidden="true" class="ml-1.5 text-[0.9em]">
      <span v-if="props.sortBy === props.sortKey">{{ props.sortDir === 'asc' ? '▲' : '▼' }}</span>
      <span v-else class="opacity-30">▲</span>
    </span>
  </th>
</template>
