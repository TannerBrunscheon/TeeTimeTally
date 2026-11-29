using NCalc;
using System.Globalization;

namespace TeeTimeTally.API.Services;

public sealed record FinancialSimulationRow(
	int PlayerCount,
	decimal TotalPot,
	decimal CalculatedSkinValue,
	decimal TotalPotentialSkins,
	decimal CalculatedCthPayout,
	decimal RemainingForWinner,
	bool IsValid,
	string? ErrorMessage);

public sealed record FinancialSimulationResult(
	bool IsValid,
	List<string> Errors,
	List<FinancialSimulationRow> Simulations);

public static class FinancialValidationService
{
	public static async Task<(bool IsValid, List<string> Errors)> ValidateConfigurationAsync(
		decimal buyInAmount,
		string skinValueFormula,
		string cthPayoutFormula,
		ILogger logger)
	{
		var simulation = await SimulateConfigurationAsync(buyInAmount, skinValueFormula, cthPayoutFormula, logger);
		return (simulation.IsValid, simulation.Errors);
	}

	public static async Task<FinancialSimulationResult> SimulateConfigurationAsync(
		decimal buyInAmount,
		string skinValueFormula,
		string cthPayoutFormula,
		ILogger logger)
	{
		var errors = new List<string>();
		var simulations = new List<FinancialSimulationRow>();
		bool overallIsValid = true;

		if (buyInAmount <= 0)
		{
			errors.Add("Buy-in amount must be greater than zero.");
			overallIsValid = false;
		}
		if (string.IsNullOrWhiteSpace(skinValueFormula))
		{
			errors.Add("Skin value formula cannot be empty.");
			overallIsValid = false;
		}
		if (string.IsNullOrWhiteSpace(cthPayoutFormula))
		{
			errors.Add("Closest to the Hole (CTH) payout formula cannot be empty.");
			overallIsValid = false;
		}

		if (!overallIsValid)
		{
			return new FinancialSimulationResult(false, errors, simulations);
		}

		const int minPlayers = 6;
		const int maxPlayers = 30;
		const int numberOfHoles = 18;

		for (int playerCount = minPlayers; playerCount <= maxPlayers; playerCount++)
		{
			var formulaParameters = new Dictionary<string, object>(StringComparer.OrdinalIgnoreCase)
			{
				{ "roundPlayers", playerCount }
			};

			decimal totalPot = playerCount * buyInAmount;

			try
			{
				var (isSkinEvaluated, skinValue) = await EvaluateFormulaAsync(skinValueFormula, formulaParameters, logger);
				var (isCthEvaluated, cthPayout) = await EvaluateFormulaAsync(cthPayoutFormula, formulaParameters, logger);

				string? rowError = null;
				if (!isSkinEvaluated)
				{
					rowError = $"Skin value formula ('{skinValueFormula}') is invalid for {playerCount} players.";
					errors.Add(rowError);
				}
				else if (skinValue < 0)
				{
					rowError = $"Calculated skin value is negative ({skinValue:C}) for {playerCount} players.";
					errors.Add(rowError);
				}

				if (!isCthEvaluated)
				{
					var cthErr = $"CTH payout formula ('{cthPayoutFormula}') is invalid for {playerCount} players.";
					errors.Add(cthErr);
					rowError ??= cthErr;
				}
				else if (cthPayout < 0)
				{
					var cthErr = $"Calculated CTH payout is negative ({cthPayout:C}) for {playerCount} players.";
					errors.Add(cthErr);
					rowError ??= cthErr;
				}

				if (rowError is not null)
				{
					overallIsValid = false;
					simulations.Add(new FinancialSimulationRow(
						playerCount,
						totalPot,
						Math.Round(skinValue, 2),
						0m,
						Math.Round(cthPayout, 2),
						0m,
						false,
						rowError));
					continue;
				}

				decimal totalPotentialSkinsValue = numberOfHoles * skinValue;
				decimal remainingForWinner = totalPot - totalPotentialSkinsValue - cthPayout;
				bool rowValid = remainingForWinner > 0;

				if (!rowValid)
				{
					rowError = $"Does not guarantee a positive payout for the overall winner (Remaining: {remainingForWinner:C}).";
					errors.Add($"Configuration is invalid for {playerCount} players: {rowError} Pot: {totalPot:C}, Skins Total: {totalPotentialSkinsValue:C}, CTH: {cthPayout:C}.");
					overallIsValid = false;
				}

				simulations.Add(new FinancialSimulationRow(
					playerCount,
					Math.Round(totalPot, 2),
					Math.Round(skinValue, 2),
					Math.Round(totalPotentialSkinsValue, 2),
					Math.Round(cthPayout, 2),
					Math.Round(remainingForWinner, 2),
					rowValid,
					rowError));
			}
			catch (Exception ex)
			{
				logger.LogError(ex, "Error during financial simulation for {PlayerCount} players.", playerCount);
				var err = $"An unexpected error occurred during simulation for {playerCount} players.";
				errors.Add(err);
				overallIsValid = false;
				simulations.Add(new FinancialSimulationRow(playerCount, totalPot, 0m, 0m, 0m, 0m, false, err));
			}
		}

		return new FinancialSimulationResult(overallIsValid, errors, simulations);
	}

	/// <summary>
	/// Evaluates a given formula string using NCalc with provided parameters (e.g., "[roundPlayers]").
	/// </summary>
	public static async Task<(bool Success, decimal Value)> EvaluateFormulaAsync(string formula, IDictionary<string, object> parameters, ILogger logger)
	{
		if (string.IsNullOrWhiteSpace(formula))
		{
			return (false, 0);
		}
		try
		{
			var expression = new Expression(formula, ExpressionOptions.IgnoreCaseAtBuiltInFunctions);

			foreach (var param in parameters)
			{
				expression.Parameters[param.Key] = param.Value;
			}

			object? evaluationResult = await expression.EvaluateAsync();

			if (expression.HasErrors())
			{
				logger.LogWarning("NCalc evaluation error for formula '{Formula}': {Error}", formula, expression.Error);
				return (false, 0);
			}

			if (evaluationResult != null)
			{
				return (true, Convert.ToDecimal(evaluationResult, CultureInfo.InvariantCulture));
			}

			logger.LogWarning("NCalc evaluation for formula '{Formula}' resulted in null.", formula);
			return (false, 0);
		}
		catch (Exception ex)
		{
			logger.LogError(ex, "Exception evaluating formula '{Formula}' with NCalc. Parameters: {@Parameters}", formula, parameters);
			return (false, 0);
		}
	}
}
