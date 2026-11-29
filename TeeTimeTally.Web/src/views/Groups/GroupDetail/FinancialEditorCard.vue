<script setup lang="ts">
import { ref, watch, computed, onMounted } from 'vue';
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
  <div class="card shadow-sm mb-4">
    <div class="card-header d-flex justify-content-between align-items-center">
      <span><i class="bi bi-cash-coin me-2"></i>Financial Configuration</span>
      <button
        v-if="props.mode === 'view' && canManageFinances"
        class="btn btn-sm btn-light rounded-pill px-3"
        @click="emit('editClicked')"
      >
        <i class="bi bi-pencil me-1"></i>Edit
      </button>
    </div>

    <div class="card-body">
      <div v-if="props.mode === 'view'">
        <div v-if="props.group?.activeFinancialConfiguration" class="row g-2 tabular-nums">
          <div class="col-md-4">
            <div class="text-muted small">Buy-In Amount</div>
            <div class="fs-5 fw-semibold">${{ props.group.activeFinancialConfiguration.buyInAmount.toFixed(2) }}</div>
          </div>
          <div class="col-md-4">
            <div class="text-muted small">Skin Value Formula</div>
            <code>{{ props.group.activeFinancialConfiguration.skinValueFormula }}</code>
          </div>
          <div class="col-md-4">
            <div class="text-muted small">CTH Payout Formula</div>
            <code>{{ props.group.activeFinancialConfiguration.cthPayoutFormula }}</code>
          </div>
        </div>
        <div v-else class="alert alert-warning mb-0">
          No active financial configuration set. A Scorer or Admin must configure one before starting rounds.
        </div>
      </div>

      <div v-else>
        <div class="row g-3 mb-3">
          <div class="col-md-4">
            <label class="form-label fw-semibold">Buy-In ($)</label>
            <input v-model.number="currentBuyInAmount" type="number" step="0.5" min="0.01" class="form-control" required />
          </div>
          <div class="col-md-4">
            <label class="form-label fw-semibold">Skin Value Formula</label>
            <input v-model="currentSkinValueFormula" type="text" class="form-control font-monospace" required />
          </div>
          <div class="col-md-4">
            <label class="form-label fw-semibold">CTH Payout Formula</label>
            <input v-model="currentCthPayoutFormula" type="text" class="form-control font-monospace" required />
          </div>
        </div>

        <p class="small text-muted mb-3">
          Available variable: <code>[roundPlayers]</code> (validated across 6–30 players by the API).
        </p>

        <div class="d-flex flex-wrap gap-2 align-items-center mb-3">
          <button
            type="button"
            class="btn btn-gold btn-sm rounded-pill px-3"
            :disabled="isValidating"
            @click="validateFormulas"
          >
            <span v-if="isValidating" class="spinner-border spinner-border-sm me-1"></span>
            <i v-else class="bi bi-calculator me-1"></i>
            {{ hasPassedValidation && !isDirty ? 'Validated ✓' : 'Validate Formulas' }}
          </button>

          <button
            v-if="simulationRows.length > 0"
            type="button"
            class="btn btn-outline-secondary btn-sm rounded-pill px-3"
            @click="showSimulationTable = !showSimulationTable"
          >
            {{ showSimulationTable ? 'Hide' : 'Show' }} Simulation ({{ simulationRows.length }} rows)
          </button>

          <div v-if="props.mode === 'editForm'" class="ms-auto d-flex gap-2">
            <button type="button" class="btn btn-outline-secondary btn-sm rounded-pill px-3" @click="emit('cancelEdit')">
              Cancel
            </button>
            <button
              type="button"
              class="btn btn-primary btn-sm rounded-pill px-3"
              :disabled="isSaving || isDirty || !hasPassedValidation"
              @click="handleSaveChanges"
            >
              <span v-if="isSaving" class="spinner-border spinner-border-sm me-1"></span>Save Financials
            </button>
          </div>
        </div>

        <div v-if="hasPassedValidation && !isDirty" class="alert alert-success py-2 small">
          <i class="bi bi-check-circle-fill me-1"></i>Valid across all player counts (6–30).
        </div>
        <div v-else-if="validationFailed" class="alert alert-danger py-2 small">
          <strong>Validation Failed:</strong>
          <ul class="mb-0 mt-1 ps-3">
            <li v-for="(err, idx) in validationErrors.slice(0, 6)" :key="idx">{{ err }}</li>
          </ul>
        </div>
        <div v-if="saveError" class="alert alert-danger py-2 small">{{ saveError }}</div>

        <div v-if="showSimulationTable && simulationRows.length > 0" class="table-responsive mt-3" style="max-height: 260px;">
          <table class="table table-sm table-hover tabular-nums mb-0">
            <thead class="sticky-top">
              <tr>
                <th>Players</th>
                <th class="text-end">Pot</th>
                <th class="text-end">Skin / Hole</th>
                <th class="text-end">18 Skins</th>
                <th class="text-end">CTH</th>
                <th class="text-end">Winner Min</th>
                <th class="text-center">Status</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="row in simulationRows" :key="row.playerCount" :class="{ 'table-danger': !row.isValid }">
                <td>{{ row.playerCount }}</td>
                <td class="text-end">${{ row.totalPot.toFixed(2) }}</td>
                <td class="text-end">${{ row.calculatedSkinValue.toFixed(2) }}</td>
                <td class="text-end">${{ row.totalPotentialSkins.toFixed(2) }}</td>
                <td class="text-end">${{ row.calculatedCthPayout.toFixed(2) }}</td>
                <td class="text-end fw-semibold">${{ row.remainingForWinner.toFixed(2) }}</td>
                <td class="text-center">
                  <i v-if="row.isValid" class="bi bi-check-circle-fill text-success"></i>
                  <i v-else class="bi bi-x-circle-fill text-danger" :title="row.errorMessage || 'Invalid'"></i>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  </div>
</template>
