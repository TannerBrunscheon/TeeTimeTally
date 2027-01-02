<script setup lang="ts">
import { ref, watch, computed, onMounted } from 'vue';
import { Calculator, CheckCircle2, Coins, XCircle } from '@lucide/vue';
import * as groupsApi from '@/api/groups';
import * as financialsApi from '@/api/financials';
import { useCurrentUserStore } from '@/stores/currentUser';
import { getErrorMessage } from '@/lib/api';
import type {
  CreateGroupFinancialConfigurationInputDTO,
  FinancialSimulationRow,
  Group,
} from '@/models';

const props = defineProps<{
  group?: Group;
  mode: 'view' | 'editForm' | 'createForm';
  initialValuesForCreate?: CreateGroupFinancialConfigurationInputDTO;
}>();

const emit = defineEmits<{
  (e: 'financialConfigUpdated'): void;
  (
    e: 'configChanged',
    payload: {
      data: CreateGroupFinancialConfigurationInputDTO;
      validationStatus: { isValidSchema: boolean; allSimulationsPassed: boolean; isDirty: boolean };
    },
  ): void;
  (e: 'cancelEdit'): void;
  (e: 'editClicked'): void;
}>();

const currentUser = useCurrentUserStore();

const currentBuyInAmount = ref(6);
const currentSkinValueFormula = ref('[roundPlayers] * 0.25');
const currentCthPayoutFormula = ref('[roundPlayers] - 1');

const isDirty = ref(true);
const isValidating = ref(false);
const isSaving = ref(false);
const hasPassedValidation = ref(false);
const validationFailed = ref(false);
const validationErrors = ref<string[]>([]);
const simulationRows = ref<FinancialSimulationRow[]>([]);
const showSimulationTable = ref(false);
const saveError = ref<string | null>(null);

const canManageFinances = computed(() =>
  props.mode === 'createForm' ? true : currentUser.isScorerFor(props.group?.id),
);

const isEditing = computed(() => props.mode === 'editForm' || props.mode === 'createForm');

function getInitialData(): CreateGroupFinancialConfigurationInputDTO {
  if (props.mode === 'createForm' && props.initialValuesForCreate) {
    return props.initialValuesForCreate;
  }
  if (props.group?.activeFinancialConfiguration) {
    return {
      buyInAmount: props.group.activeFinancialConfiguration.buyInAmount,
      skinValueFormula: props.group.activeFinancialConfiguration.skinValueFormula,
      cthPayoutFormula: props.group.activeFinancialConfiguration.cthPayoutFormula,
    };
  }
  return {
    buyInAmount: 6,
    skinValueFormula: '[roundPlayers] * 0.25',
    cthPayoutFormula: '[roundPlayers] - 1',
  };
}

function emitConfigChanged() {
  const schemaValid =
    currentBuyInAmount.value > 0 &&
    currentSkinValueFormula.value.trim().length > 0 &&
    currentCthPayoutFormula.value.trim().length > 0;

  emit('configChanged', {
    data: {
      buyInAmount: currentBuyInAmount.value,
      skinValueFormula: currentSkinValueFormula.value.trim(),
      cthPayoutFormula: currentCthPayoutFormula.value.trim(),
    },
    validationStatus: {
      isValidSchema: schemaValid,
      allSimulationsPassed: hasPassedValidation.value && !isDirty.value,
      isDirty: isDirty.value,
    },
  });
}

function populateFields() {
  const data = getInitialData();
  currentBuyInAmount.value = data.buyInAmount;
  currentSkinValueFormula.value = data.skinValueFormula;
  currentCthPayoutFormula.value = data.cthPayoutFormula;
  isDirty.value = props.mode === 'createForm';
  hasPassedValidation.value = false;
  validationFailed.value = false;
  validationErrors.value = [];
  simulationRows.value = [];
  showSimulationTable.value = false;
  saveError.value = null;
}

onMounted(() => {
  populateFields();
  if (props.mode === 'createForm') emitConfigChanged();
});

watch(
  () => [props.group?.id, props.mode] as const,
  () => {
    populateFields();
    if (props.mode === 'createForm') emitConfigChanged();
  },
);

watch([currentBuyInAmount, currentSkinValueFormula, currentCthPayoutFormula], () => {
  if (isEditing.value) {
    isDirty.value = true;
    hasPassedValidation.value = false;
    validationFailed.value = false;
    if (props.mode === 'createForm') emitConfigChanged();
  }
});

async function validateFormulas() {
  isValidating.value = true;
  validationErrors.value = [];
  simulationRows.value = [];
  validationFailed.value = false;
  hasPassedValidation.value = false;
  showSimulationTable.value = true;

  try {
    const result = await financialsApi.validateFinancialConfiguration({
      buyInAmount: Number(currentBuyInAmount.value),
      skinValueFormula: currentSkinValueFormula.value.trim(),
      cthPayoutFormula: currentCthPayoutFormula.value.trim(),
    });
    simulationRows.value = result.simulations;
    validationErrors.value = result.errors;
    hasPassedValidation.value = result.isValid;
    validationFailed.value = !result.isValid;
    if (result.isValid) {
      isDirty.value = false;
    }
  } catch (err) {
    validationFailed.value = true;
    validationErrors.value = [getErrorMessage(err, 'Failed to validate formulas.')];
  } finally {
    isValidating.value = false;
    if (props.mode === 'createForm') emitConfigChanged();
  }
}

async function handleSaveChanges() {
  if (props.mode !== 'editForm' || !props.group || !hasPassedValidation.value || isDirty.value) return;
  isSaving.value = true;
  saveError.value = null;
  try {
    await groupsApi.updateGroup(props.group.id, {
      newFinancials: {
        buyInAmount: Number(currentBuyInAmount.value),
        skinValueFormula: currentSkinValueFormula.value.trim(),
        cthPayoutFormula: currentCthPayoutFormula.value.trim(),
      },
    });
    emit('financialConfigUpdated');
  } catch (err) {
    saveError.value = getErrorMessage(err, 'Failed to save financial configuration.');
  } finally {
    isSaving.value = false;
  }
}
</script>

<template>
  <div class="card-augusta mb-5">
    <div class="card-augusta-header">
      <span class="flex items-center gap-2">
        <Coins class="h-4 w-4 text-[var(--augusta-text)]" />
        <span>Financial Configuration</span>
      </span>
      <button
        v-if="props.mode === 'view' && canManageFinances"
        type="button"
        class="btn-augusta-outline btn-augusta-sm px-3"
        @click="emit('editClicked')"
      >
        Edit
      </button>
    </div>

    <div class="card-augusta-body">
      <div v-if="props.mode === 'view'">
        <div v-if="props.group?.activeFinancialConfiguration" class="grid grid-cols-1 gap-3 tabular-nums md:grid-cols-3">
          <div>
            <div class="text-xs text-[var(--clubhouse-muted)]">Buy-In Amount</div>
            <div class="text-lg font-semibold">${{ props.group.activeFinancialConfiguration.buyInAmount.toFixed(2) }}</div>
          </div>
          <div>
            <div class="text-xs text-[var(--clubhouse-muted)]">Skin Value Formula</div>
            <code class="rounded bg-[var(--clubhouse-surface-muted)] px-1.5 py-0.5 text-sm text-[var(--augusta-pine-text)]">{{ props.group.activeFinancialConfiguration.skinValueFormula }}</code>
          </div>
          <div>
            <div class="text-xs text-[var(--clubhouse-muted)]">CTH Payout Formula</div>
            <code class="rounded bg-[var(--clubhouse-surface-muted)] px-1.5 py-0.5 text-sm text-[var(--augusta-pine-text)]">{{ props.group.activeFinancialConfiguration.cthPayoutFormula }}</code>
          </div>
        </div>
        <div v-else class="alert-augusta-warning">
          No active financial configuration set. A Scorer or Admin must configure one before starting rounds.
        </div>
      </div>

      <div v-else>
        <div class="mb-3 grid grid-cols-1 gap-3 md:grid-cols-3">
          <div>
            <label class="label-augusta">Buy-In ($)</label>
            <input v-model.number="currentBuyInAmount" type="number" step="0.5" min="0.01" class="input-augusta" required />
          </div>
          <div>
            <label class="label-augusta">Skin Value Formula</label>
            <input v-model="currentSkinValueFormula" type="text" class="input-augusta font-mono text-sm" required />
          </div>
          <div>
            <label class="label-augusta">CTH Payout Formula</label>
            <input v-model="currentCthPayoutFormula" type="text" class="input-augusta font-mono text-sm" required />
          </div>
        </div>

        <p class="mb-3 text-xs text-[var(--clubhouse-muted)]">
          Available variable: <code class="rounded bg-[var(--clubhouse-surface-muted)] px-1 py-0.5 text-[var(--augusta-pine-text)]">[roundPlayers]</code> (validated across 6–30 players by the API).
        </p>

        <div class="mb-3 flex flex-wrap items-center gap-2">
          <button
            type="button"
            class="btn-gold btn-augusta-sm px-3"
            :disabled="isValidating"
            @click="validateFormulas"
          >
            <span v-if="isValidating" class="spinner-augusta spinner-augusta-sm"></span>
            <Calculator v-else class="h-3.5 w-3.5" />
            <span>{{ hasPassedValidation && !isDirty ? 'Validated ✓' : 'Validate Formulas' }}</span>
          </button>

          <button
            v-if="simulationRows.length > 0"
            type="button"
            class="btn-augusta-secondary btn-augusta-sm px-3"
            @click="showSimulationTable = !showSimulationTable"
          >
            {{ showSimulationTable ? 'Hide' : 'Show' }} Simulation ({{ simulationRows.length }} rows)
          </button>

          <div v-if="props.mode === 'editForm'" class="ml-auto flex gap-2">
            <button type="button" class="btn-augusta-secondary btn-augusta-sm px-3" @click="emit('cancelEdit')">
              Cancel
            </button>
            <button
              type="button"
              class="btn-augusta btn-augusta-sm px-3"
              :disabled="isSaving || isDirty || !hasPassedValidation"
              @click="handleSaveChanges"
            >
              <span v-if="isSaving" class="spinner-augusta spinner-augusta-sm"></span>
              <span>Save Financials</span>
            </button>
          </div>
        </div>

        <div v-if="hasPassedValidation && !isDirty" class="alert-augusta-success mb-2 flex items-center gap-1.5 py-2 text-sm">
          <CheckCircle2 class="h-4 w-4 shrink-0" />
          <span>Valid across all player counts (6–30).</span>
        </div>
        <div v-else-if="validationFailed" class="alert-augusta-danger mb-2 py-2 text-sm">
          <strong>Validation Failed:</strong>
          <ul class="m-0 mt-1 list-disc pl-5">
            <li v-for="(err, idx) in validationErrors.slice(0, 6)" :key="idx">{{ err }}</li>
          </ul>
        </div>
        <div v-if="saveError" class="alert-augusta-danger py-2 text-sm">{{ saveError }}</div>

        <div v-if="showSimulationTable && simulationRows.length > 0" class="mt-3 max-h-64 overflow-auto">
          <table class="table-augusta tabular-nums">
            <thead class="sticky top-0">
              <tr>
                <th>Players</th>
                <th class="text-right">Pot</th>
                <th class="text-right">Skin / Hole</th>
                <th class="text-right">18 Skins</th>
                <th class="text-right">CTH</th>
                <th class="text-right">Winner Min</th>
                <th class="text-center">Status</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="row in simulationRows" :key="row.playerCount" :class="{ 'bg-[var(--clubhouse-danger-bg)]': !row.isValid }">
                <td>{{ row.playerCount }}</td>
                <td class="text-right">${{ row.totalPot.toFixed(2) }}</td>
                <td class="text-right">${{ row.calculatedSkinValue.toFixed(2) }}</td>
                <td class="text-right">${{ row.totalPotentialSkins.toFixed(2) }}</td>
                <td class="text-right">${{ row.calculatedCthPayout.toFixed(2) }}</td>
                <td class="text-right font-semibold">${{ row.remainingForWinner.toFixed(2) }}</td>
                <td class="text-center">
                  <CheckCircle2 v-if="row.isValid" class="mx-auto h-4 w-4 text-[var(--clubhouse-success-text)]" />
                  <XCircle v-else class="mx-auto h-4 w-4 text-[var(--clubhouse-danger-text)]" :title="row.errorMessage || 'Invalid'" />
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  </div>
</template>
