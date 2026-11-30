using FastEndpoints;
using Microsoft.AspNetCore.Authorization;
using TeeTimeTally.API.Auth;

namespace TeeTimeTally.API.Endpoints.Golfer.Me;

public record GetMyGolferProfileResponse(
	Guid Id,
	string Auth0UserId,
	string FullName,
	string Email,
	bool IsSystemAdmin,
	DateTime CreatedAt,
	DateTime UpdatedAt,
	bool IsDeleted,
	DateTime? DeletedAt,
	IReadOnlyCollection<Guid> MemberGroupIds,
	IReadOnlyCollection<Guid> ScorerGroupIds
);

[HttpGet("/golfers/me"), Authorize]
public class GetMyProfileEndpoint(ICurrentGolferService currentGolferService)
	: EndpointWithoutRequest<GetMyGolferProfileResponse>
{
	public override async Task HandleAsync(CancellationToken ct)
	{
		var golfer = await currentGolferService.GetOrSyncCurrentGolferAsync(ct);

		if (golfer is null)
		{
			await Send.ResultAsync(TypedResults.Problem(
				title: "Forbidden",
				detail: "Your golfer profile could not be resolved or is currently inactive.",
				statusCode: StatusCodes.Status403Forbidden));
			return;
		}

		await Send.OkAsync(new GetMyGolferProfileResponse(
			Id: golfer.Id,
			Auth0UserId: golfer.Auth0UserId,
			FullName: golfer.FullName,
			Email: golfer.Email,
			IsSystemAdmin: golfer.IsSystemAdmin,
			CreatedAt: golfer.CreatedAt,
			UpdatedAt: golfer.UpdatedAt,
			IsDeleted: false,
			DeletedAt: null,
			MemberGroupIds: golfer.MemberGroupIds,
			ScorerGroupIds: golfer.ScorerGroupIds
		), ct);
	}
}
