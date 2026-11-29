import { apiFetch } from '@/lib/api';
import type { CreateGroupFinancialConfigurationInputDTO, FinancialSimulationResult } from '@/models';

export function validateFinancialConfiguration(
  payload: CreateGroupFinancialConfigurationInputDTO,
): Promise<FinancialSimulationResult> {
  return apiFetch<FinancialSimulationResult>('/api/financials/validate', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}
