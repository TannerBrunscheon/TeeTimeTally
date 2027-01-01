using System.Net;
using System.Net.Http.Json;
using Dapper;
using TeeTimeTally.API.Endpoints.Groups;
using TeeTimeTally.API.Endpoints.Rounds;
using TeeTimeTally.API.Models.Reports;

namespace TeeTimeTally.Tests.Integration;

[Collection("Integration")]
[Trait("Category", "Integration")]
public sealed class ApiIntegrationTests(IntegrationTestFixture fixture)
{
    [Fact]
    public async Task HealthEndpoints_AreAnonymousAndConnectedToPostgres()
    {
        var internalHealth = await fixture.Client.GetAsync("/health");
        var publicHealth = await fixture.Client.GetAsync("/api/health");

        Assert.Equal(HttpStatusCode.OK, internalHealth.StatusCode);
        Assert.Equal(HttpStatusCode.OK, publicHealth.StatusCode);
        var body = await publicHealth.Content.ReadAsStringAsync();
        Assert.Contains("\"database\":\"connected\"", body);
    }

    [Fact]
    public async Task ProtectedEndpoint_WithoutAuth_Returns401()
    {
        var response = await fixture.Client.GetAsync("/api/groups");
        Assert.Equal(HttpStatusCode.Unauthorized, response.StatusCode);
    }

    [Fact]
    public async Task PureValidator_InvalidShape_Returns400()
    {
        var suffix = Guid.NewGuid().ToString("N")[..8];
        var (_, _) = await fixture.SeedAdminAndCourseAsync(suffix);
        var adminClient = fixture.CreateUserClient($"auth0|admin-{suffix}", $"admin-{suffix}@example.com", $"Admin {suffix}");

        var response = await adminClient.PostAsJsonAsync("/api/groups", new
        {
            name = "",
            defaultCourseId = (Guid?)null,
        });

        Assert.Equal(HttpStatusCode.BadRequest, response.StatusCode);
    }

    [Fact]
    public async Task GroupLifecycle_DuplicateName409_DefaultCourseName_AndOutsider403()
    {
        var suffix = Guid.NewGuid().ToString("N")[..8];
        var (_, courseId) = await fixture.SeedAdminAndCourseAsync(suffix);
        var adminClient = fixture.CreateUserClient($"auth0|admin-{suffix}", $"admin-{suffix}@example.com", $"Admin {suffix}");
        var outsiderClient = fixture.CreateUserClient($"auth0|outsider-{suffix}", $"outsider-{suffix}@example.com", $"Outsider {suffix}");

        var createResponse = await adminClient.PostAsJsonAsync("/api/groups", new CreateGroupRequest(
            Name: $"Skins Club {suffix}",
            DefaultCourseId: courseId,
            OptionalInitialFinancials: new CreateGroupFinancialConfigurationInputDTO(20m, "roundPlayers * 1", "roundPlayers * 1")));

        Assert.Equal(HttpStatusCode.Created, createResponse.StatusCode);
        var created = await createResponse.Content.ReadFromJsonAsync<GroupResponse>();
        Assert.NotNull(created);
        Assert.Equal($"Pine Valley {suffix}", created.DefaultCourseName);

        var dupResponse = await adminClient.PostAsJsonAsync("/api/groups", new CreateGroupRequest(
            Name: $"skins club {suffix}",
            DefaultCourseId: courseId,
            OptionalInitialFinancials: null));
        Assert.Equal(HttpStatusCode.Conflict, dupResponse.StatusCode);

        var outsiderGet = await outsiderClient.GetAsync($"/api/groups/{created.Id}");
        Assert.Equal(HttpStatusCode.Forbidden, outsiderGet.StatusCode);

        var missingGet = await adminClient.GetAsync($"/api/groups/{Guid.NewGuid()}");
        Assert.Equal(HttpStatusCode.NotFound, missingGet.StatusCode);
    }

    [Fact]
    public async Task FullRoundFlow_UnnestScores_V6TypedPayouts_AuthZBeforeStatus_AndConcurrentFinalize()
    {
        var suffix = Guid.NewGuid().ToString("N")[..8];
        var (_, courseId) = await fixture.SeedAdminAndCourseAsync(suffix);
        var adminClient = fixture.CreateUserClient($"auth0|admin-{suffix}", $"admin-{suffix}@example.com", $"Admin {suffix}");
        var outsiderClient = fixture.CreateUserClient($"auth0|outsider2-{suffix}", $"outsider2-{suffix}@example.com", $"Outsider2 {suffix}");

        var createGroupResp = await adminClient.PostAsJsonAsync("/api/groups", new CreateGroupRequest(
            Name: $"Saturday League {suffix}",
            DefaultCourseId: courseId,
            OptionalInitialFinancials: new CreateGroupFinancialConfigurationInputDTO(20m, "2", "10")));
        Assert.Equal(HttpStatusCode.Created, createGroupResp.StatusCode);
        var group = (await createGroupResp.Content.ReadFromJsonAsync<GroupResponse>())!;

        var playerIds = new List<Guid>();
        await using (var conn = await fixture.OpenDbAsync())
        {
            for (int i = 0; i < 6; i++)
            {
                var pid = await conn.ExecuteScalarAsync<Guid>(@"
                    INSERT INTO golfers (full_name, email, is_system_admin, is_deleted)
                    VALUES (@Name, @Email, FALSE, FALSE)
                    RETURNING id;",
                    new { Name = $"Player {i} {suffix}", Email = $"p{i}-{suffix}@example.com" });
                playerIds.Add(pid);
                await conn.ExecuteAsync(
                    "INSERT INTO group_members (group_id, golfer_id, is_scorer, joined_at) VALUES (@G, @P, FALSE, NOW());",
                    new { G = group.Id, P = pid });
            }
        }

        var startResp = await adminClient.PostAsJsonAsync($"/api/groups/{group.Id}/rounds", new
        {
            courseId,
            allParticipatingGolferIds = playerIds,
            teams = new[]
            {
                new { teamNameOrNumber = "Team A", golferIdsInTeam = playerIds.Take(2).ToList() },
                new { teamNameOrNumber = "Team B", golferIdsInTeam = playerIds.Skip(2).Take(2).ToList() },
                new { teamNameOrNumber = "Team C", golferIdsInTeam = playerIds.Skip(4).Take(2).ToList() },
            },
            roundDate = "2026-06-15T00:00:00Z",
        });
        Assert.Equal(HttpStatusCode.Created, startResp.StatusCode);
        var round = (await startResp.Content.ReadFromJsonAsync<StartRoundResponse>())!;

        // Outsider cannot probe round status via CompleteRound (must return 403, not 409).
        var outsiderComplete = await outsiderClient.PostAsJsonAsync($"/api/rounds/{round.RoundId}/complete", new
        {
            cthWinnerGolferId = playerIds[0],
        });
        Assert.Equal(HttpStatusCode.Forbidden, outsiderComplete.StatusCode);

        // Submit all 18 holes for all 3 teams via single UNNEST batch upsert.
        var scores = new List<TeamHoleScoreRequest>();
        for (int hole = 1; hole <= 18; hole++)
        {
            scores.Add(new TeamHoleScoreRequest(round.TeamsInRound[0].TeamId, hole, hole == 1 ? 3 : 4));
            scores.Add(new TeamHoleScoreRequest(round.TeamsInRound[1].TeamId, hole, 5));
            scores.Add(new TeamHoleScoreRequest(round.TeamsInRound[2].TeamId, hole, 6));
        }

        var submitResp = await adminClient.PostAsJsonAsync($"/api/rounds/{round.RoundId}/scores", new
        {
            scoresToSubmit = scores,
        });
        Assert.Equal(HttpStatusCode.OK, submitResp.StatusCode);
        var submitBody = await submitResp.Content.ReadFromJsonAsync<SubmitScoresResponse>();
        Assert.Equal(54, submitBody!.ScoresProcessedSuccessfully);
        Assert.Equal("Completed", submitBody.RoundStatusAfterSubmit);

        // Concurrent finalization: exactly one succeeds (200) and one conflicts (409).
        var payload = new { cthWinnerGolferId = playerIds[0] };
        var results = await Task.WhenAll(
            adminClient.PostAsJsonAsync($"/api/rounds/{round.RoundId}/complete", payload),
            adminClient.PostAsJsonAsync($"/api/rounds/{round.RoundId}/complete", payload));
        var statuses = results.Select(r => r.StatusCode).OrderBy(s => s).ToList();
        Assert.Equal([HttpStatusCode.OK, HttpStatusCode.Conflict], statuses);

        // Verify V6 typed payout columns are populated in PostgreSQL.
        await using (var conn = await fixture.OpenDbAsync())
        {
            var typedCount = await conn.ExecuteScalarAsync<int>(@"
                SELECT COUNT(*) FROM round_payout_summary
                WHERE round_id = @RoundId AND (skins_winnings > 0 OR cth_winnings > 0 OR overall_winnings > 0);",
                new { round.RoundId });
            Assert.True(typedCount > 0);
        }

        // Verify Year-End Report reads V6 typed columns cleanly.
        var reportResp = await adminClient.GetAsync($"/api/groups/{group.Id}/reports/year/2026");
        Assert.Equal(HttpStatusCode.OK, reportResp.StatusCode);
        var report = await reportResp.Content.ReadFromJsonAsync<GroupYearEndReportDto>();
        Assert.NotNull(report);
        Assert.Equal(6, report.Players.Count);
        Assert.True(report.Players.Sum(p => p.TotalWinnings) > 0m);
    }
}
