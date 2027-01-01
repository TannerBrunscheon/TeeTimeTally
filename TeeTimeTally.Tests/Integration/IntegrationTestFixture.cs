using System.Security.Claims;
using System.Text.Encodings.Web;
using Dapper;
using DotNet.Testcontainers.Builders;
using DotNet.Testcontainers.Containers;
using DotNet.Testcontainers.Networks;
using Microsoft.AspNetCore.Authentication;
using Microsoft.AspNetCore.Hosting;
using Microsoft.AspNetCore.Mvc.Testing;
using Microsoft.AspNetCore.TestHost;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.DependencyInjection.Extensions;
using Microsoft.Extensions.Logging;
using Microsoft.Extensions.Options;
using Npgsql;
using Testcontainers.PostgreSql;

namespace TeeTimeTally.Tests.Integration;

public sealed class TestAuthHandler(
    IOptionsMonitor<AuthenticationSchemeOptions> options,
    ILoggerFactory logger,
    UrlEncoder encoder) : AuthenticationHandler<AuthenticationSchemeOptions>(options, logger, encoder)
{
    public const string SchemeName = "TestAuth";
    public const string SubHeader = "X-Test-Sub";
    public const string EmailHeader = "X-Test-Email";
    public const string NameHeader = "X-Test-Name";

    protected override Task<AuthenticateResult> HandleAuthenticateAsync()
    {
        if (!Request.Headers.TryGetValue(SubHeader, out var subValues) || string.IsNullOrWhiteSpace(subValues))
        {
            return Task.FromResult(AuthenticateResult.NoResult());
        }

        var sub = subValues.ToString();
        var claims = new List<Claim>
        {
            new(ClaimTypes.NameIdentifier, sub),
            new(ClaimTypes.Email, Request.Headers.TryGetValue(EmailHeader, out var email) ? email.ToString() : $"{sub}@example.com"),
            new(ClaimTypes.Name, Request.Headers.TryGetValue(NameHeader, out var name) ? name.ToString() : sub),
        };

        var identity = new ClaimsIdentity(claims, SchemeName);
        var principal = new ClaimsPrincipal(identity);
        var ticket = new AuthenticationTicket(principal, SchemeName);
        return Task.FromResult(AuthenticateResult.Success(ticket));
    }
}

public sealed class IntegrationTestFixture : IAsyncLifetime
{
    private INetwork? _network;
    private PostgreSqlContainer? _postgres;
    private IContainer? _flyway;
    private WebApplicationFactory<Program>? _factory;

    public string ConnectionString { get; private set; } = string.Empty;
    public HttpClient Client { get; private set; } = null!;

    public async Task InitializeAsync()
    {
        var migrationsPath = FindMigrationsPath();
        const string dbName = "teetimetally_test";
        const string dbUser = "postgres";
        const string dbPassword = "postgres_test_password";
        const string pgAlias = "pg-test";

        _network = new NetworkBuilder().Build();
        await _network.CreateAsync();

        _postgres = new PostgreSqlBuilder("postgres:18")
            .WithDatabase(dbName)
            .WithUsername(dbUser)
            .WithPassword(dbPassword)
            .WithNetwork(_network)
            .WithNetworkAliases(pgAlias)
            .Build();
        await _postgres.StartAsync();

        _flyway = new ContainerBuilder("flyway/flyway:13-alpine")
            .WithNetwork(_network)
            .WithBindMount(migrationsPath, "/flyway/sql")
            .WithCommand(
                $"-url=jdbc:postgresql://{pgAlias}:5432/{dbName}",
                $"-user={dbUser}",
                $"-password={dbPassword}",
                "-connectRetries=10",
                "migrate")
            .Build();

        await _flyway.StartAsync();

        var exitCode = await _flyway.GetExitCodeAsync();
        var (stdout, stderr) = await _flyway.GetLogsAsync();
        if (exitCode != 0)
        {
            throw new InvalidOperationException($"Flyway migration container exited with code {exitCode}.\nSTDOUT:\n{stdout}\nSTDERR:\n{stderr}");
        }

        ConnectionString = _postgres.GetConnectionString();
        Environment.SetEnvironmentVariable("DBConnectionString", ConnectionString);

        _factory = new WebApplicationFactory<Program>().WithWebHostBuilder(builder =>
        {
            builder.UseEnvironment("Staging");
            builder.UseSetting("DBConnectionString", ConnectionString);
            builder.UseSetting("Auth0:Domain", "example.us.auth0.com");
            builder.UseSetting("Auth0:Audience", "https://api.example.com");
            builder.ConfigureTestServices(services =>
            {
                services.RemoveAll<NpgsqlDataSource>();
                services.AddNpgsqlDataSource(ConnectionString);
                services.AddAuthentication(options =>
                {
                    options.DefaultAuthenticateScheme = TestAuthHandler.SchemeName;
                    options.DefaultChallengeScheme = TestAuthHandler.SchemeName;
                    options.DefaultScheme = TestAuthHandler.SchemeName;
                }).AddScheme<AuthenticationSchemeOptions, TestAuthHandler>(TestAuthHandler.SchemeName, _ => { });
            });
        });

        Client = _factory.CreateClient();
    }

    public HttpClient CreateUserClient(string sub, string email, string fullName)
    {
        var client = _factory!.CreateClient();
        client.DefaultRequestHeaders.Add(TestAuthHandler.SubHeader, sub);
        client.DefaultRequestHeaders.Add(TestAuthHandler.EmailHeader, email);
        client.DefaultRequestHeaders.Add(TestAuthHandler.NameHeader, fullName);
        return client;
    }

    public async Task<NpgsqlConnection> OpenDbAsync()
    {
        var conn = new NpgsqlConnection(ConnectionString);
        await conn.OpenAsync();
        return conn;
    }

    public async Task<(Guid AdminId, Guid CourseId)> SeedAdminAndCourseAsync(string suffix)
    {
        await using var conn = await OpenDbAsync();
        var adminId = await conn.ExecuteScalarAsync<Guid>(@"
            INSERT INTO golfers (auth0_user_id, full_name, email, is_system_admin, is_deleted)
            VALUES (@Sub, @Name, @Email, TRUE, FALSE)
            RETURNING id;",
            new { Sub = $"auth0|admin-{suffix}", Name = $"Admin {suffix}", Email = $"admin-{suffix}@example.com" });

        var courseId = await conn.ExecuteScalarAsync<Guid>(@"
            INSERT INTO courses (name, cth_hole_number, created_by_golfer_id, is_deleted)
            VALUES (@Name, 7, @AdminId, FALSE)
            RETURNING id;",
            new { Name = $"Pine Valley {suffix}", AdminId = adminId });

        return (adminId, courseId);
    }

    public async Task DisposeAsync()
    {
        Client?.Dispose();
        if (_factory is not null) await _factory.DisposeAsync();
        if (_flyway is not null) await _flyway.DisposeAsync();
        if (_postgres is not null) await _postgres.DisposeAsync();
        if (_network is not null) await _network.DisposeAsync();
    }

    private static string FindMigrationsPath()
    {
        var dir = new DirectoryInfo(AppContext.BaseDirectory);
        while (dir is not null)
        {
            var candidate = Path.Combine(dir.FullName, "TeeTimeTally.Database", "migrations");
            if (Directory.Exists(candidate))
            {
                return candidate;
            }
            dir = dir.Parent;
        }
        throw new DirectoryNotFoundException("Could not locate TeeTimeTally.Database/migrations directory.");
    }
}

[CollectionDefinition("Integration")]
public sealed class IntegrationTestCollection : ICollectionFixture<IntegrationTestFixture>;
