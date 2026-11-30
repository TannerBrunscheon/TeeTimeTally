using FastEndpoints;
using Microsoft.AspNetCore.Authorization;
using TeeTimeTally.API.Auth;
using TeeTimeTally.API.Models.Reports;
using TeeTimeTally.API.Services;

namespace TeeTimeTally.API.Endpoints.Reports;

[HttpGet("/groups/{GroupId:guid}/reports/year/{Year:int}"), Authorize]
public class GetGroupYearEndReportEndpoint(
	ReportService reportService,
	ICurrentGolferService currentGolferService) : EndpointWithoutRequest<GroupYearEndReportDto>
{
	public override async Task HandleAsync(CancellationToken ct)
	{
		var groupId = Guid.Parse(Route<string>("GroupId")!);
		var year = int.Parse(Route<string>("Year")!);

		var currentGolfer = await currentGolferService.GetOrSyncCurrentGolferAsync(ct);
		if (currentGolfer is null || !currentGolfer.CanViewGroup(groupId))
		{
			await Send.ResultAsync(TypedResults.Problem(title: "Forbidden", detail: "You do not have access to reports for this group.", statusCode: StatusCodes.Status403Forbidden));
			return;
		}

		var report = await reportService.GetGroupYearEndReportAsync(groupId, year, ct);
		await Send.OkAsync(report, ct);
	}
}
