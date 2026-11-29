using FastEndpoints;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.HttpOverrides;
using Microsoft.IdentityModel.Tokens;
using Scalar.AspNetCore;
using System.Globalization;
using System.Security.Claims;
using TeeTimeTally.API.Identity;
using TeeTimeTally.API.Services;

var builder = WebApplication.CreateBuilder(args);
builder.Configuration.AddJsonFile("appsettings.Local.json", optional: true, reloadOnChange: true);

var cultureInfo = new CultureInfo("en-US");
CultureInfo.DefaultThreadCurrentCulture = cultureInfo;
CultureInfo.DefaultThreadCurrentUICulture = cultureInfo;

builder.Services.Configure<ForwardedHeadersOptions>(options =>
{
	options.ForwardedHeaders = ForwardedHeaders.XForwardedFor | ForwardedHeaders.XForwardedProto;
	options.KnownIPNetworks.Clear();
	options.KnownProxies.Clear();
});

builder.Services.AddOpenApi();
builder.Services.AddFastEndpoints();

builder.Services.AddAuthentication(JwtBearerDefaults.AuthenticationScheme)
	.AddJwtBearer(JwtBearerDefaults.AuthenticationScheme, options =>
	{
		options.Authority = builder.Configuration["Auth0:Domain"];
		options.Audience = builder.Configuration["Auth0:Audience"];
		options.TokenValidationParameters = new TokenValidationParameters
		{
			ValidIssuer = builder.Configuration["Auth0:Domain"],
			NameClaimType = ClaimTypes.NameIdentifier,
			RoleClaimType = "permissions",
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

builder.Services.AddAuthorization();

var dbConnectionString = builder.Configuration["DBConnectionString"]
	?? throw new InvalidOperationException("Configuration value 'DBConnectionString' is required.");

builder.Services.AddNpgsqlDataSource(dbConnectionString);
builder.Services.AddScoped<ReportService>();

// Temporary until Phase 2 replaces 22-scope RBAC with DB-backed Admin / Per-Group Scorer / Standard User roles
builder.Services.AddSingleton<IAuthorizationPolicyProvider, ApplicationAuthorizationPolicyProvider>();
builder.Services.AddSingleton<IAuthorizationHandler, ScopeAuthorizationHandler>();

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

if (app.Environment.IsDevelopment() || app.Environment.IsStaging())
{
	app.MapOpenApi();
	app.MapScalarApiReference();
}

app.UseCors("AllowedOrigins");
app.UseAuthentication();
app.UseAuthorization();

app.MapGet("/health", () => Results.Ok(new { status = "healthy" })).AllowAnonymous();

app.UseFastEndpoints(config =>
{
	config.Endpoints.RoutePrefix = "api";
});

app.Run();
