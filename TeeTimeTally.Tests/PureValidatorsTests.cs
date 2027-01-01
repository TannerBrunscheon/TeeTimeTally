using TeeTimeTally.API.Endpoints.Groups;
using TeeTimeTally.API.Endpoints.Groups.GroupManagement;
using TeeTimeTally.API.Endpoints.Rounds;

namespace TeeTimeTally.Tests;

public class PureValidatorsTests
{
    [Fact]
    public void CreateGroupRequestValidator_ValidInput_Passes()
    {
        var validator = new CreateGroupRequestValidator();
        var result = validator.Validate(new CreateGroupRequest(
            Name: "Sunday Skins",
            DefaultCourseId: Guid.NewGuid(),
            OptionalInitialFinancials: new CreateGroupFinancialConfigurationInputDTO(20m, "roundPlayers * 1", "roundPlayers * 1")));

        Assert.True(result.IsValid);
    }

    [Fact]
    public void CreateGroupRequestValidator_EmptyNameAndEmptyCourseId_Fails()
    {
        var validator = new CreateGroupRequestValidator();
        var result = validator.Validate(new CreateGroupRequest(
            Name: "",
            DefaultCourseId: Guid.Empty,
            OptionalInitialFinancials: null));

        Assert.False(result.IsValid);
        Assert.Contains(result.Errors, e => e.PropertyName == nameof(CreateGroupRequest.Name));
        Assert.Contains(result.Errors, e => e.PropertyName == nameof(CreateGroupRequest.DefaultCourseId));
    }

    [Fact]
    public void UpdateGroupRequestValidator_RejectsBothExistingAndNewFinancials()
    {
        var validator = new UpdateGroupRequestValidator();
        var result = validator.Validate(new UpdateGroupRequest
        {
            GroupId = Guid.NewGuid(),
            ExistingActiveFinancialConfigurationId = Guid.NewGuid(),
            NewFinancials = new NewFinancialConfigurationDetails(10m, "1", "1")
        });

        Assert.False(result.IsValid);
    }

    [Fact]
    public void AddGolfersToGroupRequestValidator_RejectsDuplicatesAndEmptyGuids()
    {
        var dup = Guid.NewGuid();
        var validator = new AddGolfersToGroupRequestValidator();
        var result = validator.Validate(new AddGolfersToGroupRequest
        {
            GroupId = Guid.NewGuid(),
            GolferIds = [dup, dup, Guid.Empty]
        });

        Assert.False(result.IsValid);
        Assert.Contains(result.Errors, e => e.PropertyName == nameof(AddGolfersToGroupRequest.GolferIds));
        Assert.Contains(result.Errors, e => e.PropertyName.StartsWith("GolferIds["));
    }

    [Fact]
    public void RemoveGolfersFromGroupRequestValidator_RejectsEmptyAndDuplicateIds()
    {
        var id = Guid.NewGuid();
        var validator = new RemoveGolfersFromGroupRequestValidator();
        var result = validator.Validate(new RemoveGolfersFromGroupRequest
        {
            GroupId = Guid.NewGuid(),
            GolferIds = [id, id, Guid.Empty]
        });

        Assert.False(result.IsValid);
    }

    [Fact]
    public void SetGroupMemberScorerStatusRequestValidator_RequiresNonEmptyGuids()
    {
        var validator = new SetGroupMemberScorerStatusRequestValidator();
        var result = validator.Validate(new SetGroupMemberScorerStatusRequest
        {
            GroupId = Guid.Empty,
            MemberGolferId = Guid.Empty,
            IsScorer = true
        });

        Assert.False(result.IsValid);
        Assert.Equal(2, result.Errors.Count);
    }

    [Fact]
    public void StartRoundRequestValidator_ValidSixPlayerTwoTeamRound_Passes()
    {
        var g = Enumerable.Range(0, 6).Select(_ => Guid.NewGuid()).ToList();
        var validator = new StartRoundRequestValidator();
        var result = validator.Validate(new StartRoundRequest
        {
            GroupId = Guid.NewGuid(),
            CourseId = Guid.NewGuid(),
            AllParticipatingGolferIds = g,
            Teams =
            [
                new TeamDefinitionRequest { TeamNameOrNumber = "Team 1", GolferIdsInTeam = g.Take(3).ToList() },
                new TeamDefinitionRequest { TeamNameOrNumber = "Team 2", GolferIdsInTeam = g.Skip(3).ToList() }
            ]
        });

        Assert.True(result.IsValid);
    }

    [Fact]
    public void StartRoundRequestValidator_FewerThanSixPlayers_Fails()
    {
        var g = Enumerable.Range(0, 4).Select(_ => Guid.NewGuid()).ToList();
        var validator = new StartRoundRequestValidator();
        var result = validator.Validate(new StartRoundRequest
        {
            GroupId = Guid.NewGuid(),
            CourseId = Guid.NewGuid(),
            AllParticipatingGolferIds = g,
            Teams =
            [
                new TeamDefinitionRequest { TeamNameOrNumber = "Team 1", GolferIdsInTeam = g.Take(2).ToList() },
                new TeamDefinitionRequest { TeamNameOrNumber = "Team 2", GolferIdsInTeam = g.Skip(2).ToList() }
            ]
        });

        Assert.False(result.IsValid);
    }

    [Fact]
    public void SubmitScoresRequestValidator_ValidatesHoleRangeScoreAndDuplicates()
    {
        var teamId = Guid.NewGuid();
        var validator = new SubmitScoresRequestValidator();
        var result = validator.Validate(new SubmitScoresRequest
        {
            RoundId = Guid.NewGuid(),
            ScoresToSubmit =
            [
                new TeamHoleScoreRequest(teamId, 1, 4),
                new TeamHoleScoreRequest(teamId, 1, 5),
                new TeamHoleScoreRequest(teamId, 19, 0)
            ]
        });

        Assert.False(result.IsValid);
        Assert.Contains(result.Errors, e => e.ErrorMessage.Contains("Duplicate"));
        Assert.Contains(result.Errors, e => e.PropertyName.Contains("HoleNumber"));
        Assert.Contains(result.Errors, e => e.PropertyName.Contains("Score"));
    }

    [Fact]
    public void CompleteRoundRequestValidator_RequiresRoundIdAndCthWinnerId()
    {
        var validator = new CompleteRoundRequestValidator();
        var result = validator.Validate(new CompleteRoundRequest
        {
            RoundId = Guid.Empty,
            CthWinnerGolferId = Guid.Empty
        });

        Assert.False(result.IsValid);
        Assert.Equal(2, result.Errors.Count);
    }
}
