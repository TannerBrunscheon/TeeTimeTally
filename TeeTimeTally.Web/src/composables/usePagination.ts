import { computed, ref, watch } from 'vue';
import type { ComputedRef, Ref } from 'vue';

export function usePagination<T>(items: Ref<T[]> | ComputedRef<T[]>, pageSize = 10) {
  const currentPage = ref(1);
  const totalItems = computed(() => items.value.length);
  const totalPages = computed(() => Math.max(1, Math.ceil(totalItems.value / pageSize)));

  watch(totalPages, (maxPage) => {
    if (currentPage.value > maxPage) {
      currentPage.value = maxPage;
    }
  });

  const pagedItems = computed(() => {
    const start = (currentPage.value - 1) * pageSize;
    return items.value.slice(start, start + pageSize);
  });

  const rangeStart = computed(() => (totalItems.value === 0 ? 0 : (currentPage.value - 1) * pageSize + 1));
  const rangeEnd = computed(() => Math.min(totalItems.value, currentPage.value * pageSize));

  return { currentPage, totalItems, totalPages, pagedItems, rangeStart, rangeEnd };
}
