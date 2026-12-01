using TeeTimeTally.API.Endpoints.Rounds;

namespace TeeTimeTally.API.Services;

public sealed record PayoutTeamInput(Guid Id, string TeamNameOrNumber);
public sealed record PayoutParticipantInput(Guid GolferId, string FullName, Guid TeamId);
public sealed record PayoutScoreInput(Guid TeamId, short HoleNumber, short Score);

public sealed record RoundPayoutCalculationResult(
	List<SkinPayoutDetailResponse> SkinPayouts,
	decimal TotalSkinsPaidOut,
	decimal FinalSkinRolloverAmount,
	CthPayoutDetailResponse? CthPayout,
	decimal ActualCthPaidOut,
	List<OverallWinnerPayoutResponse> OverallWinnerPayouts,
	decimal TotalOverallWinnerPayoutPaid,
	Dictionary<Guid, PlayerPayoutBreakdown> PerPlayerBreakdowns,
	Dictionary<Guid, decimal> PerPlayerTotalWinnings
);

public static class RoundPayoutCalculator
{
	private static decimal RoundCents(decimal value) =>
		Math.Round(value, 2, MidpointRounding.AwayFromZero);

	public static RoundPayoutCalculationResult Calculate(
		decimal totalPot,
		decimal calculatedSkinValuePerHole,
		decimal calculatedCthPayout,
		Guid cthWinnerGolferId,
		IReadOnlyList<PayoutTeamInput> teams,
		IReadOnlyList<PayoutParticipantInput> participants,
		IReadOnlyList<PayoutScoreInput> scores,
		IReadOnlyList<Guid> overallWinnerTeamIds)
	{
		var teamsById = teams.ToDictionary(t => t.Id);
		var participantsByTeam = participants.GroupBy(p => p.TeamId).ToDictionary(g => g.Key, g => g.ToList());
		var participantsById = participants.ToDictionary(p => p.GolferId);

		var scoresByHoleThenTeam = scores
			.GroupBy(s => s.HoleNumber)
			.OrderBy(g => g.Key)
			.ToDictionary(g => g.Key, g => g.ToDictionary(s => s.TeamId, s => s.Score));

		var skinPayouts = new List<SkinPayoutDetailResponse>();
		var perPlayerSkins = participants.ToDictionary(p => p.GolferId, _ => 0m);
		var perPlayerCth = participants.ToDictionary(p => p.GolferId, _ => 0m);
		var perPlayerOverall = participants.ToDictionary(p => p.GolferId, _ => 0m);

		decimal totalSkinsPaidOut = 0;
		decimal currentCarryOverSkinValue = 0;

		for (short holeNumber = 1; holeNumber <= 18; holeNumber++)
		{
			decimal skinValueAtStake = calculatedSkinValuePerHole + currentCarryOverSkinValue;
			currentCarryOverSkinValue = 0;

			if (!scoresByHoleThenTeam.TryGetValue(holeNumber, out var scoresForHole) || scoresForHole.Count == 0)
				continue;

			var minScoreOnHole = scoresForHole.Values.Min();
			var winningTeamIdsForHole = scoresForHole
				.Where(kvp => kvp.Value == minScoreOnHole)
				.Select(kvp => kvp.Key)
				.ToList();

			if (winningTeamIdsForHole.Count == 1)
			{
				var winningTeamId = winningTeamIdsForHole[0];
				skinPayouts.Add(new SkinPayoutDetailResponse(
					winningTeamId,
					teamsById[winningTeamId].TeamNameOrNumber,
					holeNumber,
					skinValueAtStake,
					skinValueAtStake > calculatedSkinValuePerHole));
				totalSkinsPaidOut += skinValueAtStake;

				if (participantsByTeam.TryGetValue(winningTeamId, out var members) && members.Count > 0)
				{
					decimal share = RoundCents(skinValueAtStake / members.Count);
					foreach (var member in members)
					{
						perPlayerSkins[member.GolferId] = RoundCents(perPlayerSkins[member.GolferId] + share);
					}
				}
			}
			else
			{
				currentCarryOverSkinValue = skinValueAtStake;
			}
		}

		decimal finalSkinRolloverAmount = currentCarryOverSkinValue;

		CthPayoutDetailResponse? cthPayout = null;
		decimal actualCthPaidOut = 0;
		if (calculatedCthPayout > 0 &&
			participantsById.TryGetValue(cthWinnerGolferId, out var cthWinnerProfile) &&
			teamsById.TryGetValue(cthWinnerProfile.TeamId, out var cthWinningTeamInfo))
		{
			actualCthPaidOut = RoundCents(calculatedCthPayout);
			cthPayout = new CthPayoutDetailResponse(
				cthWinnerGolferId,
				cthWinnerProfile.FullName,
				cthWinningTeamInfo.Id,
				cthWinningTeamInfo.TeamNameOrNumber,
				actualCthPaidOut);
			perPlayerCth[cthWinnerGolferId] = RoundCents(perPlayerCth[cthWinnerGolferId] + actualCthPaidOut);
		}

		decimal overallWinnerPayoutPool = totalPot - totalSkinsPaidOut - finalSkinRolloverAmount - actualCthPaidOut;
		var overallWinnerPayouts = new List<OverallWinnerPayoutResponse>();
		decimal totalOverallWinnerPayoutPaid = 0;

		if (overallWinnerPayoutPool > 0 && overallWinnerTeamIds.Count > 0)
		{
			decimal payoutPerWinningTeam = Math.Round(
				overallWinnerPayoutPool / overallWinnerTeamIds.Count,
				2,
				MidpointRounding.ToEven);

			foreach (var winnerTeamId in overallWinnerTeamIds)
			{
				overallWinnerPayouts.Add(new OverallWinnerPayoutResponse(
					winnerTeamId,
					teamsById[winnerTeamId].TeamNameOrNumber,
					payoutPerWinningTeam));
				totalOverallWinnerPayoutPaid += payoutPerWinningTeam;

				if (participantsByTeam.TryGetValue(winnerTeamId, out var members) && members.Count > 0)
				{
					decimal share = RoundCents(payoutPerWinningTeam / members.Count);
					foreach (var member in members)
					{
						perPlayerOverall[member.GolferId] = RoundCents(perPlayerOverall[member.GolferId] + share);
					}
				}
			}
		}

		var perPlayerBreakdowns = new Dictionary<Guid, PlayerPayoutBreakdown>(participants.Count);
		var perPlayerTotals = new Dictionary<Guid, decimal>(participants.Count);

		foreach (var participant in participants)
		{
			var breakdown = new PlayerPayoutBreakdown(
				SkinsWinnings: RoundCents(perPlayerSkins[participant.GolferId]),
				CthWinnings: RoundCents(perPlayerCth[participant.GolferId]),
				OverallWinnings: RoundCents(perPlayerOverall[participant.GolferId]));
			perPlayerBreakdowns[participant.GolferId] = breakdown;
			perPlayerTotals[participant.GolferId] = RoundCents(
				breakdown.SkinsWinnings + breakdown.CthWinnings + breakdown.OverallWinnings);
		}

		return new RoundPayoutCalculationResult(
			SkinPayouts: skinPayouts,
			TotalSkinsPaidOut: totalSkinsPaidOut,
			FinalSkinRolloverAmount: finalSkinRolloverAmount,
			CthPayout: cthPayout,
			ActualCthPaidOut: actualCthPaidOut,
			OverallWinnerPayouts: overallWinnerPayouts,
			TotalOverallWinnerPayoutPaid: totalOverallWinnerPayoutPaid,
			PerPlayerBreakdowns: perPlayerBreakdowns,
			PerPlayerTotalWinnings: perPlayerTotals);
	}
}
