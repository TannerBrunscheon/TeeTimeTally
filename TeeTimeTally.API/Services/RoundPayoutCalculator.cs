using TeeTimeTally.API.Endpoints.Rounds;

namespace TeeTimeTally.API.Services;

public sealed record PayoutTeamInput(Guid Id, string TeamNameOrNumber);
public sealed record PayoutParticipantInput(Guid GolferId, string FullName, Guid TeamId);
public sealed record PayoutScoreInput(Guid TeamId, short HoleNumber, short Score);

public sealed record RoundPayoutCalculationResult(
	List<SkinPayoutDetailResponse> SkinPayouts,
	decimal TotalSkinsPaidOut,
	decimal FinalSkinRolloverAmount,
	decimal RoundingRemainder,
	CthPayoutDetailResponse? CthPayout,
	decimal ActualCthPaidOut,
	List<OverallWinnerPayoutResponse> OverallWinnerPayouts,
	decimal TotalOverallWinnerPayoutPaid,
	Dictionary<Guid, PlayerPayoutBreakdown> PerPlayerBreakdowns,
	Dictionary<Guid, decimal> PerPlayerTotalWinnings
);

public static class RoundPayoutCalculator
{
	private static decimal FloorCents(decimal value) =>
		value <= 0m ? 0m : Math.Floor(value * 100m) / 100m;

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
		var teamSkinsWon = teams.ToDictionary(t => t.Id, _ => 0m);
		var perPlayerSkins = participants.ToDictionary(p => p.GolferId, _ => 0m);
		var perPlayerCth = participants.ToDictionary(p => p.GolferId, _ => 0m);
		var perPlayerOverall = participants.ToDictionary(p => p.GolferId, _ => 0m);

		decimal nominalSkinsWon = 0m;
		decimal currentCarryOverSkinValue = 0m;

		for (short holeNumber = 1; holeNumber <= 18; holeNumber++)
		{
			decimal skinValueAtStake = calculatedSkinValuePerHole + currentCarryOverSkinValue;
			currentCarryOverSkinValue = 0m;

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
				teamSkinsWon[winningTeamId] += skinValueAtStake;
				nominalSkinsWon += skinValueAtStake;
			}
			else
			{
				currentCarryOverSkinValue = skinValueAtStake;
			}
		}

		// Divide each team's cumulative skin winnings once to avoid multi-hole decimal fraction drift.
		foreach (var team in teams)
		{
			if (teamSkinsWon[team.Id] <= 0m) continue;
			if (!participantsByTeam.TryGetValue(team.Id, out var members) || members.Count == 0) continue;

			decimal perPlayerShare = FloorCents(teamSkinsWon[team.Id] / members.Count);
			foreach (var member in members)
			{
				perPlayerSkins[member.GolferId] += perPlayerShare;
			}
		}

		decimal unclaimedClosingRollover = currentCarryOverSkinValue;

		CthPayoutDetailResponse? cthPayout = null;
		decimal actualCthPaidOut = 0m;
		if (calculatedCthPayout > 0m &&
			participantsById.TryGetValue(cthWinnerGolferId, out var cthWinnerProfile) &&
			teamsById.TryGetValue(cthWinnerProfile.TeamId, out var cthWinningTeamInfo))
		{
			actualCthPaidOut = FloorCents(calculatedCthPayout);
			cthPayout = new CthPayoutDetailResponse(
				cthWinnerGolferId,
				cthWinnerProfile.FullName,
				cthWinningTeamInfo.Id,
				cthWinningTeamInfo.TeamNameOrNumber,
				actualCthPaidOut);
			perPlayerCth[cthWinnerGolferId] += actualCthPaidOut;
		}

		decimal overallWinnerPayoutPool = totalPot - nominalSkinsWon - unclaimedClosingRollover - actualCthPaidOut;
		var overallWinnerPayouts = new List<OverallWinnerPayoutResponse>();

		if (overallWinnerPayoutPool > 0m && overallWinnerTeamIds.Count > 0)
		{
			decimal teamAllocation = FloorCents(overallWinnerPayoutPool / overallWinnerTeamIds.Count);

			foreach (var winnerTeamId in overallWinnerTeamIds)
			{
				if (!participantsByTeam.TryGetValue(winnerTeamId, out var members) || members.Count == 0)
				{
					overallWinnerPayouts.Add(new OverallWinnerPayoutResponse(
						winnerTeamId,
						teamsById[winnerTeamId].TeamNameOrNumber,
						0m));
					continue;
				}

				decimal perPlayerShare = FloorCents(teamAllocation / members.Count);
				decimal teamActualPaid = perPlayerShare * members.Count;

				overallWinnerPayouts.Add(new OverallWinnerPayoutResponse(
					winnerTeamId,
					teamsById[winnerTeamId].TeamNameOrNumber,
					teamActualPaid));

				foreach (var member in members)
				{
					perPlayerOverall[member.GolferId] += perPlayerShare;
				}
			}
		}

		var perPlayerBreakdowns = new Dictionary<Guid, PlayerPayoutBreakdown>(participants.Count);
		var perPlayerTotals = new Dictionary<Guid, decimal>(participants.Count);

		foreach (var participant in participants)
		{
			var breakdown = new PlayerPayoutBreakdown(
				SkinsWinnings: FloorCents(perPlayerSkins[participant.GolferId]),
				CthWinnings: FloorCents(perPlayerCth[participant.GolferId]),
				OverallWinnings: FloorCents(perPlayerOverall[participant.GolferId]));
			perPlayerBreakdowns[participant.GolferId] = breakdown;
			perPlayerTotals[participant.GolferId] = breakdown.SkinsWinnings + breakdown.CthWinnings + breakdown.OverallWinnings;
		}

		decimal actualSkinsPaidOut = perPlayerBreakdowns.Values.Sum(b => b.SkinsWinnings);
		decimal actualOverallPaidOut = perPlayerBreakdowns.Values.Sum(b => b.OverallWinnings);

		decimal unallocatedSkinsChange = Math.Max(0m, nominalSkinsWon - actualSkinsPaidOut);
		decimal unallocatedOverallChange = overallWinnerPayoutPool > 0m
			? Math.Max(0m, overallWinnerPayoutPool - actualOverallPaidOut)
			: 0m;
		decimal roundingRemainder = unallocatedSkinsChange + unallocatedOverallChange;

		return new RoundPayoutCalculationResult(
			SkinPayouts: skinPayouts,
			TotalSkinsPaidOut: actualSkinsPaidOut,
			FinalSkinRolloverAmount: unclaimedClosingRollover,
			RoundingRemainder: roundingRemainder,
			CthPayout: cthPayout,
			ActualCthPaidOut: actualCthPaidOut,
			OverallWinnerPayouts: overallWinnerPayouts,
			TotalOverallWinnerPayoutPaid: actualOverallPaidOut,
			PerPlayerBreakdowns: perPlayerBreakdowns,
			PerPlayerTotalWinnings: perPlayerTotals);
	}
}
