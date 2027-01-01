using Microsoft.AspNetCore.Diagnostics;
using Microsoft.AspNetCore.Mvc;
using Npgsql;

namespace TeeTimeTally.API.Middleware;

public sealed class GlobalExceptionHandler(
	IHostEnvironment environment,
	ILogger<GlobalExceptionHandler> logger) : IExceptionHandler
{
	public async ValueTask<bool> TryHandleAsync(
		HttpContext httpContext,
		Exception exception,
		CancellationToken cancellationToken)
	{
		var (statusCode, title, detail) = MapException(exception, environment.IsDevelopment());

		if (statusCode >= StatusCodes.Status500InternalServerError)
		{
			logger.LogError(exception, "Unhandled exception for {Method} {Path} (TraceId: {TraceId})",
				httpContext.Request.Method, httpContext.Request.Path, httpContext.TraceIdentifier);
		}
		else
		{
			logger.LogWarning(exception, "Handled conflict exception for {Method} {Path} (TraceId: {TraceId})",
				httpContext.Request.Method, httpContext.Request.Path, httpContext.TraceIdentifier);
		}

		var problem = new ProblemDetails
		{
			Status = statusCode,
			Title = title,
			Detail = detail,
			Instance = httpContext.Request.Path,
		};
		problem.Extensions["traceId"] = httpContext.TraceIdentifier;

		httpContext.Response.StatusCode = statusCode;
		await httpContext.Response.WriteAsJsonAsync(
			problem,
			options: null,
			contentType: "application/problem+json",
			cancellationToken: cancellationToken);
		return true;
	}

	private static (int StatusCode, string Title, string Detail) MapException(Exception exception, bool isDevelopment)
	{
		if (exception is PostgresException pgEx && pgEx.SqlState == PostgresErrorCodes.UniqueViolation)
		{
			return (
				StatusCodes.Status409Conflict,
				"Conflict",
				"A record with the same unique value already exists.");
		}

		return (
			StatusCodes.Status500InternalServerError,
			"Internal Server Error",
			isDevelopment ? exception.Message : "An unexpected error occurred.");
	}
}
