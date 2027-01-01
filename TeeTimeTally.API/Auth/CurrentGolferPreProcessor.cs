using FastEndpoints;
using Microsoft.AspNetCore.Authorization;

namespace TeeTimeTally.API.Auth;

public static class CurrentGolferHttpContextExtensions
{
	internal const string CurrentGolferItemKey = "TeeTimeTally.CurrentGolfer";

	public static void SetCurrentGolfer(this HttpContext httpContext, CurrentGolferContext golfer)
	{
		httpContext.Items[CurrentGolferItemKey] = golfer;
	}

	public static CurrentGolferContext GetCurrentGolfer(this HttpContext httpContext)
	{
		if (httpContext.Items.TryGetValue(CurrentGolferItemKey, out var value)
			&& value is CurrentGolferContext golfer)
		{
			return golfer;
		}

		throw new InvalidOperationException(
			"CurrentGolferContext is not available on HttpContext. Ensure the endpoint is authenticated and CurrentGolferPreProcessor ran.");
	}
}

public sealed class CurrentGolferPreProcessor : IGlobalPreProcessor
{
	public async Task PreProcessAsync(IPreProcessorContext context, CancellationToken ct)
	{
		var httpContext = context.HttpContext;
		var endpoint = httpContext.GetEndpoint();
		if (endpoint?.Metadata.GetMetadata<IAllowAnonymous>() is not null)
		{
			return;
		}

		if (httpContext.User.Identity?.IsAuthenticated != true)
		{
			return;
		}

		var currentGolferService = httpContext.RequestServices.GetRequiredService<ICurrentGolferService>();
		var golfer = await currentGolferService.GetOrSyncCurrentGolferAsync(ct);

		if (golfer is null)
		{
			if (!httpContext.Response.HasStarted)
			{
				await httpContext.Response.SendResultAsync(TypedResults.Problem(
					title: "Forbidden",
					detail: "User profile not found or inactive.",
					statusCode: StatusCodes.Status403Forbidden));
			}
			return;
		}

		httpContext.SetCurrentGolfer(golfer);
	}
}
