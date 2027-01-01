using System.Text.Json;
using Microsoft.AspNetCore.Http;
using Microsoft.Extensions.FileProviders;
using Microsoft.Extensions.Hosting;
using Microsoft.Extensions.Logging.Abstractions;
using Npgsql;
using TeeTimeTally.API.Middleware;

namespace TeeTimeTally.Tests;

public class GlobalExceptionHandlerTests
{
    private sealed class StubHostEnvironment(string environmentName) : IHostEnvironment
    {
        public string EnvironmentName { get; set; } = environmentName;
        public string ApplicationName { get; set; } = "TeeTimeTally.Tests";
        public string ContentRootPath { get; set; } = AppContext.BaseDirectory;
        public IFileProvider ContentRootFileProvider { get; set; } = new NullFileProvider();
    }

    private static (GlobalExceptionHandler Handler, DefaultHttpContext Context, MemoryStream Body) Create(string env)
    {
        var handler = new GlobalExceptionHandler(
            new StubHostEnvironment(env),
            NullLogger<GlobalExceptionHandler>.Instance);

        var body = new MemoryStream();
        var ctx = new DefaultHttpContext
        {
            TraceIdentifier = "trace-123"
        };
        ctx.Request.Method = "GET";
        ctx.Request.Path = "/api/groups";
        ctx.Response.Body = body;

        return (handler, ctx, body);
    }

    [Fact]
    public async Task Production_UnhandledException_RedactsDetailAndSetsTraceId()
    {
        var (handler, ctx, body) = Create(Environments.Production);

        var handled = await handler.TryHandleAsync(ctx, new InvalidOperationException("sensitive sql error"), CancellationToken.None);

        Assert.True(handled);
        Assert.Equal(StatusCodes.Status500InternalServerError, ctx.Response.StatusCode);
        Assert.Contains("application/problem+json", ctx.Response.ContentType);

        body.Position = 0;
        using var doc = await JsonDocument.ParseAsync(body);
        Assert.Equal("An unexpected error occurred.", doc.RootElement.GetProperty("detail").GetString());
        Assert.Equal("trace-123", doc.RootElement.GetProperty("traceId").GetString());
    }

    [Fact]
    public async Task Development_UnhandledException_IncludesExceptionMessage()
    {
        var (handler, ctx, body) = Create(Environments.Development);

        await handler.TryHandleAsync(ctx, new InvalidOperationException("dev details"), CancellationToken.None);

        body.Position = 0;
        using var doc = await JsonDocument.ParseAsync(body);
        Assert.Equal("dev details", doc.RootElement.GetProperty("detail").GetString());
    }

    [Fact]
    public async Task PostgresUniqueViolation_Returns409Conflict()
    {
        var (handler, ctx, body) = Create(Environments.Production);
        var pgEx = new PostgresException("dup", "ERROR", "ERROR", PostgresErrorCodes.UniqueViolation);

        await handler.TryHandleAsync(ctx, pgEx, CancellationToken.None);

        Assert.Equal(StatusCodes.Status409Conflict, ctx.Response.StatusCode);
        body.Position = 0;
        using var doc = await JsonDocument.ParseAsync(body);
        Assert.Equal("Conflict", doc.RootElement.GetProperty("title").GetString());
        Assert.Equal("trace-123", doc.RootElement.GetProperty("traceId").GetString());
    }
}
