export interface FinancialSimulationRow {
  playerCount: number;
  totalPot: number;
  calculatedSkinValue: number;
  totalPotentialSkins: number;
  calculatedCthPayout: number;
  remainingForWinner: number;
  isValid: boolean;
  errorMessage?: string | null;
}

export interface FinancialSimulationResult {
  isValid: boolean;
  errors: string[];
  simulations: FinancialSimulationRow[];
}
