using FastEndpoints;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.HttpOverrides;
using Microsoft.IdentityModel.Tokens;
using Microsoft.OpenApi;
using Npgsql;
using OpenTelemetry.Trace;
using Scalar.AspNetCore;
using System.Globalization;
using System.Security.Claims;
using TeeTimeTally.API.Auth;
using TeeTimeTally.API.Middleware;
using TeeTimeTally.API.Services;

var builder = WebApplication.CreateBuilder(args);
builder.Configuration.AddJsonFile("appsettings.Local.json", optional: true, reloadOnChange: true);

if (!builder.Environment.IsDevelopment())
{
	builder.Logging.AddJsonConsole();
}

var cultureInfo = new CultureInfo("en-US");
CultureInfo.DefaultThreadCurrentCulture = cultureInfo;
CultureInfo.DefaultThreadCurrentUICulture = cultureInfo;

builder.Services.Configure<ForwardedHeadersOptions>(options =>
{
	options.ForwardedHeaders = ForwardedHeaders.XForwardedFor | ForwardedHeaders.XForwardedProto;
	options.KnownIPNetworks.Clear();
	options.KnownProxies.Clear();
});

builder.Services.AddProblemDetails();
builder.Services.AddExceptionHandler<GlobalExceptionHandler>();
builder.Services.AddOpenApi(options =>
{
	options.AddSchemaTransformer((schema, _, _) =>
	{
		if (schema.Type.HasValue
			&& (schema.Type.Value.HasFlag(JsonSchemaType.Integer) || schema.Type.Value.HasFlag(JsonSchemaType.Number))
			&& schema.Type.Value.HasFlag(JsonSchemaType.String))
		{
			schema.Type = schema.Type.Value & ~JsonSchemaType.String;
		}
		return Task.CompletedTask;
	});
});
builder.Services.AddFastEndpoints();
builder.Services.AddRateLimiter(RateLimitPolicies.ConfigureRateLimiter);
builder.Services.AddOpenTelemetry()
	.WithTracing(tracing => tracing
		.AddAspNetCoreInstrumentation()
		.AddHttpClientInstrumentation()
		.AddNpgsql()
		.AddOtlpExporter());
builder.Services.AddHttpContextAccessor();
builder.Services.AddHttpClient("Auth0UserInfo", client =>
{
	client.Timeout = TimeSpan.FromSeconds(10);
});

builder.Services.AddAuthentication(JwtBearerDefaults.AuthenticationScheme)
	.AddJwtBearer(JwtBearerDefaults.AuthenticationScheme, options =>
	{
		var auth0Authority = Auth0Settings.ToAuthority(builder.Configuration["Auth0:Domain"]);
		options.Authority = auth0Authority;
		options.Audience = builder.Configuration["Auth0:Audience"];
		options.TokenValidationParameters = new TokenValidationParameters
		{
			ValidIssuer = auth0Authority,
			NameClaimType = ClaimTypes.NameIdentifier,
			ValidateLifetime = true
		};
		options.Events = new JwtBearerEvents
		{
			OnAuthenticationFailed = context =>
			{
				var logger = context.HttpContext.RequestServices.GetRequiredService<ILogger<Program>>();
				logger.LogWarning(context.Exception, "API authentication failed");
				return Task.CompletedTask;
			},
			OnTokenValidated = context =>
			{
				var logger = context.HttpContext.RequestServices.GetRequiredService<ILogger<Program>>();
				logger.LogDebug("API token validated for subject: {User}", context.Principal?.Identity?.Name);
				return Task.CompletedTask;
			},
			OnChallenge = context =>
			{
				var logger = context.HttpContext.RequestServices.GetRequiredService<ILogger<Program>>();
				logger.LogWarning("API auth challenge: {Error} - {Description}", context.Error, context.ErrorDescription);
				return Task.CompletedTask;
			}
		};
	});

builder.Services.AddAuthorizationBuilder()
	.AddPolicy(AuthPolicies.AdminOnly, policy =>
		policy.RequireAuthenticatedUser().AddRequirements(new AdminRequirement()));

var dbConnectionString = builder.Configuration["DBConnectionString"]
	?? throw new InvalidOperationException("Configuration value 'DBConnectionString' is required.");

builder.Services.AddNpgsqlDataSource(dbConnectionString);
builder.Services.AddScoped<ICurrentGolferService, CurrentGolferService>();
builder.Services.AddScoped<IAuthorizationHandler, AdminAuthorizationHandler>();
builder.Services.AddScoped<ReportService>();
builder.Services.AddScoped<RoundOperations>();

var allowedOrigins = builder.Configuration.GetSection("Cors:AllowedOrigins").Get<string[]>() ?? [];
if (allowedOrigins.Length == 0 && builder.Environment.IsDevelopment())
{
	allowedOrigins = ["http://localhost:5173", "http://localhost:8080"];
}

builder.Services.AddCors(options =>
{
	options.AddPolicy("AllowedOrigins", policy =>
	{
		if (allowedOrigins.Length > 0)
		{
			policy
				.WithOrigins(allowedOrigins)
				.AllowAnyMethod()
				.AllowAnyHeader()
				.AllowCredentials();
		}
	});
});

var app = builder.Build();

app.UseForwardedHeaders();
app.UseExceptionHandler();

if (app.Environment.IsDevelopment() || app.Environment.IsStaging())
{
	app.MapOpenApi();
	app.MapScalarApiReference();
}

app.UseCors("AllowedOrigins");
app.UseRateLimiter();
app.UseAuthentication();
app.UseAuthorization();

static async Task<IResult> HandleHealthAsync(NpgsqlDataSource dataSource, CancellationToken ct)
{
	var result = await HealthStatusBuilder.EvaluateAsync(dataSource, ct);
	return result.IsHealthy
		? Results.Ok(result.Payload)
		: Results.Json(result.Payload, statusCode: StatusCodes.Status503ServiceUnavailable);
}

app.MapGet("/health", HandleHealthAsync).AllowAnonymous().DisableRateLimiting();
app.MapGet("/api/health", HandleHealthAsync).AllowAnonymous().RequireRateLimiting(RateLimitPolicies.PublicHealthPolicyName);

app.UseFastEndpoints(config =>
{
	config.Endpoints.RoutePrefix = "api";
	config.Endpoints.Configurator = ep => ep.PreProcessor<CurrentGolferPreProcessor>(Order.Before);
});

app.Run();
