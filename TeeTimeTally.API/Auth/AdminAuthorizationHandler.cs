using Microsoft.AspNetCore.Authorization;

namespace TeeTimeTally.API.Auth;

public sealed class AdminRequirement : IAuthorizationRequirement;

public sealed class AdminAuthorizationHandler(ICurrentGolferService currentGolferService)
	: AuthorizationHandler<AdminRequirement>
{
	protected override async Task HandleRequirementAsync(
		AuthorizationHandlerContext context,
		AdminRequirement requirement)
	{
		if (context.User.Identity?.IsAuthenticated != true)
		{
			return;
		}

		var golfer = await currentGolferService.GetOrSyncCurrentGolferAsync();
		if (golfer is not null && golfer.IsSystemAdmin)
		{
			context.Succeed(requirement);
		}
	}
}
