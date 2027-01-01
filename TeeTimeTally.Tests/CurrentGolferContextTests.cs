using Microsoft.AspNetCore.Http;
using TeeTimeTally.API.Auth;

namespace TeeTimeTally.Tests;

/// <summary>The 3-role model: System Admin, per-group Scorer, Standard User (group member).</summary>
public class CurrentGolferContextTests
{
    private static readonly Guid GroupA = Guid.NewGuid();
    private static readonly Guid GroupB = Guid.NewGuid();

    private static CurrentGolferContext Make(bool admin = false, Guid[]? member = null, Guid[]? scorer = null) =>
        new(Guid.NewGuid(), "auth0|test", "Test User", "test@example.com", admin,
            DateTime.UtcNow, DateTime.UtcNow,
            (member ?? []).ToHashSet(), (scorer ?? []).ToHashSet());

    [Fact]
    public void Admin_CanViewAndScoreAnyGroup()
    {
        var admin = Make(admin: true);
        Assert.True(admin.CanViewGroup(GroupA));
        Assert.True(admin.CanScoreGroup(GroupB));
        Assert.True(admin.IsAnyScorerOrAdmin);
    }

    [Fact]
    public void Scorer_CanScoreOnlyOwnGroup()
    {
        var scorer = Make(member: [GroupA], scorer: [GroupA]);
        Assert.True(scorer.CanViewGroup(GroupA));
        Assert.True(scorer.CanScoreGroup(GroupA));
        Assert.False(scorer.CanViewGroup(GroupB));
        Assert.False(scorer.CanScoreGroup(GroupB));
        Assert.True(scorer.IsAnyScorerOrAdmin);
    }

    [Fact]
    public void StandardMember_CanViewButNotScore()
    {
        var member = Make(member: [GroupA]);
        Assert.True(member.CanViewGroup(GroupA));
        Assert.False(member.CanScoreGroup(GroupA));
        Assert.False(member.IsAnyScorerOrAdmin);
    }

    [Fact]
    public void NonMember_HasNoAccess()
    {
        var outsider = Make(member: [GroupA]);
        Assert.False(outsider.CanViewGroup(GroupB));
        Assert.False(outsider.CanScoreGroup(GroupB));
    }

    [Fact]
    public void ScorerInOneGroup_IsOnlyStandardInAnother()
    {
        var user = Make(member: [GroupA, GroupB], scorer: [GroupA]);
        Assert.True(user.CanScoreGroup(GroupA));
        Assert.True(user.CanViewGroup(GroupB));
        Assert.False(user.CanScoreGroup(GroupB));
    }

    [Fact]
    public void HttpContext_SetAndGetCurrentGolfer_RoundTrips()
    {
        var ctx = new DefaultHttpContext();
        var golfer = Make(member: [GroupA]);

        ctx.SetCurrentGolfer(golfer);

        Assert.Same(golfer, ctx.GetCurrentGolfer());
    }

    [Fact]
    public void HttpContext_GetCurrentGolfer_ThrowsWhenMissing()
    {
        var ctx = new DefaultHttpContext();

        Assert.Throws<InvalidOperationException>(() => ctx.GetCurrentGolfer());
    }
}
