using FastEndpoints;
using Microsoft.AspNetCore.Authorization;
using TeeTimeTally.API.Services;

namespace TeeTimeTally.API.Endpoints.Financials;

public sealed record ValidateFinancialConfigurationRequest(
	decimal BuyInAmount,
	string SkinValueFormula,
	string CthPayoutFormula
);

[HttpPost("/financials/validate"), Authorize]
public class ValidateFinancialConfigurationEndpoint(ILogger<ValidateFinancialConfigurationEndpoint> logger)
	: Endpoint<ValidateFinancialConfigurationRequest, FinancialSimulationResult>
{
	public override async Task HandleAsync(ValidateFinancialConfigurationRequest req, CancellationToken ct)
	{
		var result = await FinancialValidationService.SimulateConfigurationAsync(
			req.BuyInAmount,
			req.SkinValueFormula,
			req.CthPayoutFormula,
			logger);

		await Send.OkAsync(result, ct);
	}
}
