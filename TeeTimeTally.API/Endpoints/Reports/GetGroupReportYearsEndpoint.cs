using FastEndpoints;
using Microsoft.AspNetCore.Authorization;
using TeeTimeTally.API.Auth;
using TeeTimeTally.API.Services;

namespace TeeTimeTally.API.Endpoints.Reports;

[HttpGet("/groups/{GroupId:guid}/reports/years"), Authorize]
public class GetGroupReportYearsEndpoint(
	ReportService reportService,
	ICurrentGolferService currentGolferService) : EndpointWithoutRequest<List<int>>
{
	public override async Task HandleAsync(CancellationToken ct)
	{
		var groupId = Guid.Parse(Route<string>("GroupId")!);

		var currentGolfer = await currentGolferService.GetOrSyncCurrentGolferAsync(ct);
		if (currentGolfer is null || !currentGolfer.CanViewGroup(groupId))
		{
			await Send.ResultAsync(TypedResults.Problem(title: "Forbidden", detail: "You do not have access to reports for this group.", statusCode: StatusCodes.Status403Forbidden));
			return;
		}

		var years = await reportService.GetGroupReportYearsAsync(groupId, ct);
		await Send.OkAsync(years, ct);
	}
}
