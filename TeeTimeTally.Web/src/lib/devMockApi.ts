const MOCK_GROUP_ID = '00000000-0000-0000-0000-000000000101';
const MOCK_COURSE_ID = '00000000-0000-0000-0000-000000000201';
const MOCK_ROUND_ID = '00000000-0000-0000-0000-000000000301';
const MOCK_FIN_ID = '00000000-0000-0000-0000-000000000401';

const mockGolfers = [
  { id: '00000000-0000-0000-0000-000000000001', fullName: 'Tanner Brunscheon', email: 'tanner@example.com' },
  { id: '00000000-0000-0000-0000-000000000002', fullName: 'Jordan Spieth', email: 'jordan@example.com' },
  { id: '00000000-0000-0000-0000-000000000003', fullName: 'Rory McIlroy', email: 'rory@example.com' },
  { id: '00000000-0000-0000-0000-000000000004', fullName: 'Scottie Scheffler', email: 'scottie@example.com' },
  { id: '00000000-0000-0000-0000-000000000005', fullName: 'Collin Morikawa', email: 'collin@example.com' },
  { id: '00000000-0000-0000-0000-000000000006', fullName: 'Jon Rahm', email: 'jon@example.com' },
];

const mockScores = [
  ...[4, 4, 3, 4, 5, 3, 4, 4, 4, 4, 4, 3, 5, 4, 4, 3, 4, 4].map((score, i) => ({
    teamId: '00000000-0000-0000-0000-000000000501',
    holeNumber: i + 1,
    score,
    isSkinWinner: false,
    skinValueWon: 0,
  })),
  ...[4, 3, 3, 5, 4, 3, 4, 4, 5, 4, 4, 3, 4, 4, 5, 3, 4, 4].map((score, i) => ({
    teamId: '00000000-0000-0000-0000-000000000502',
    holeNumber: i + 1,
    score,
    isSkinWinner: false,
    skinValueWon: 0,
  })),
  ...[4, 4, 4, 4, 5, 3, 4, 5, 4, 4, 4, 3, 5, 4, 4, 4, 4, 4].map((score, i) => ({
    teamId: '00000000-0000-0000-0000-000000000503',
    holeNumber: i + 1,
    score,
    isSkinWinner: false,
    skinValueWon: 0,
  })),
];

const mockRound = {
  roundId: MOCK_ROUND_ID,
  roundDate: new Date().toISOString(),
  status: 'InProgress',
  groupId: MOCK_GROUP_ID,
  groupName: 'Saturday Augusta Crew (Mock)',
  courseId: MOCK_COURSE_ID,
  courseName: 'Augusta National (Mock)',
  courseCthHoleNumber: 12,
  numPlayers: 6,
  totalPot: 120,
  financials: {
    financialConfigurationIdUsed: MOCK_FIN_ID,
    originalBuyInAmount: 20,
    originalSkinValueFormula: 'roundPlayers * 1',
    originalCthPayoutFormula: 'roundPlayers * 2',
    perRoundCalculatedSkinValuePerHole: 6,
    perRoundCalculatedCthPayout: 12,
  },
  teams: [
    {
      teamId: '00000000-0000-0000-0000-000000000501',
      teamNameOrNumber: 'Team 1',
      isOverallWinner: false,
      members: [
        { golferId: mockGolfers[0].id, fullName: mockGolfers[0].fullName },
        { golferId: mockGolfers[1].id, fullName: mockGolfers[1].fullName },
      ],
    },
    {
      teamId: '00000000-0000-0000-0000-000000000502',
      teamNameOrNumber: 'Team 2',
      isOverallWinner: false,
      members: [
        { golferId: mockGolfers[2].id, fullName: mockGolfers[2].fullName },
        { golferId: mockGolfers[3].id, fullName: mockGolfers[3].fullName },
      ],
    },
    {
      teamId: '00000000-0000-0000-0000-000000000503',
      teamNameOrNumber: 'Team 3',
      isOverallWinner: false,
      members: [
        { golferId: mockGolfers[4].id, fullName: mockGolfers[4].fullName },
        { golferId: mockGolfers[5].id, fullName: mockGolfers[5].fullName },
      ],
    },
  ],
  scores: mockScores,
  cthWinnerGolferId: null,
  cthWinnerGolferName: null,
  finalSkinRolloverAmount: null,
  finalTotalSkinsPayout: null,
  finalOverallWinnerPayoutAmount: null,
  finalizedAt: null,
  createdAt: new Date().toISOString(),
  updatedAt: new Date().toISOString(),
  playerPayouts: null,
  payoutVerificationMessage: null,
};

function jsonResponse(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json' },
  });
}

export function installDevMockApi(): void {
  const originalFetch = window.fetch.bind(window);
  window.fetch = async (input: RequestInfo | URL, init?: RequestInit) => {
    const url = typeof input === 'string' ? input : input instanceof URL ? input.toString() : input.url;
    const pathname = new URL(url, window.location.origin).pathname;
    const method = (init?.method || 'GET').toUpperCase();

    if (!pathname.startsWith('/api/')) {
      return originalFetch(input, init);
    }

    if (pathname === '/api/golfers/me' && method === 'GET') {
      return jsonResponse({
        id: mockGolfers[0].id,
        fullName: mockGolfers[0].fullName,
        email: mockGolfers[0].email,
        auth0UserId: 'mock|dev-user',
        isSystemAdmin: true,
        scorerGroupIds: [MOCK_GROUP_ID],
        memberGroupIds: [MOCK_GROUP_ID],
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      });
    }

    if (pathname === '/api/groups' && method === 'GET') {
      return jsonResponse([
        {
          id: MOCK_GROUP_ID,
          name: 'Saturday Augusta Crew (Mock)',
          defaultCourseId: MOCK_COURSE_ID,
          defaultCourseName: 'Augusta National (Mock)',
          activeFinancialConfiguration: {
            id: MOCK_FIN_ID,
            buyInAmount: 20,
            skinValueFormula: 'roundPlayers * 1',
            cthPayoutFormula: 'roundPlayers * 2',
            isValidated: true,
          },
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        },
      ]);
    }

    if (pathname === `/api/groups/${MOCK_GROUP_ID}` && method === 'GET') {
      return jsonResponse({
        id: MOCK_GROUP_ID,
        name: 'Saturday Augusta Crew (Mock)',
        defaultCourseId: MOCK_COURSE_ID,
        defaultCourseName: 'Augusta National (Mock)',
        activeFinancialConfiguration: {
          id: MOCK_FIN_ID,
          buyInAmount: 20,
          skinValueFormula: 'roundPlayers * 1',
          cthPayoutFormula: 'roundPlayers * 2',
          isValidated: true,
        },
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      });
    }

    if (pathname === `/api/groups/${MOCK_GROUP_ID}/members` && method === 'GET') {
      return jsonResponse(
        mockGolfers.map((g, i) => ({
          golferId: g.id,
          fullName: g.fullName,
          email: g.email,
          isScorer: i === 0,
          joinedAt: new Date().toISOString(),
        })),
      );
    }

    if (pathname === '/api/courses' && method === 'GET') {
      return jsonResponse([
        {
          id: MOCK_COURSE_ID,
          name: 'Augusta National (Mock)',
          cthHoleNumber: 12,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        },
      ]);
    }

    if (pathname === `/api/courses/${MOCK_COURSE_ID}` && method === 'GET') {
      return jsonResponse({
        id: MOCK_COURSE_ID,
        name: 'Augusta National (Mock)',
        cthHoleNumber: 12,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      });
    }

    if ((pathname === '/api/rounds/open' || pathname === '/api/rounds/recent') && method === 'GET') {
      return jsonResponse([
        {
          roundId: MOCK_ROUND_ID,
          roundDate: mockRound.roundDate,
          status: mockRound.status,
          groupId: mockRound.groupId,
          groupName: mockRound.groupName,
          courseName: mockRound.courseName,
          numPlayers: mockRound.numPlayers,
          totalPot: mockRound.totalPot,
        },
      ]);
    }

    if (pathname === '/api/admin/golfers' && method === 'GET') {
      return jsonResponse(
        mockGolfers.map((g, i) => ({
          id: g.id,
          fullName: g.fullName,
          email: g.email,
          auth0UserId: i < 4 ? `mock|user-${i + 1}` : null,
          isSystemAdmin: i === 0,
          isDeleted: i === 5,
          groupCount: 1,
          scorerGroupCount: i === 0 ? 1 : 0,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        })),
      );
    }

    if (pathname === `/api/groups/${MOCK_GROUP_ID}/rounds/history` && method === 'GET') {
      return jsonResponse({
        groupId: MOCK_GROUP_ID,
        rounds: [
          {
            roundId: MOCK_ROUND_ID,
            roundDate: mockRound.roundDate,
            status: mockRound.status,
            courseName: mockRound.courseName,
            numPlayers: mockRound.numPlayers,
            totalPot: mockRound.totalPot,
          },
        ],
      });
    }

    if (pathname === `/api/groups/${MOCK_GROUP_ID}/reports/years` && method === 'GET') {
      return jsonResponse([new Date().getFullYear()]);
    }

    if (pathname.startsWith(`/api/groups/${MOCK_GROUP_ID}/reports/year/`) && method === 'GET') {
      const year = Number(pathname.split('/').pop()) || new Date().getFullYear();
      return jsonResponse({
        groupId: MOCK_GROUP_ID,
        year,
        groupSummary: {
          roundsCount: 8,
          totalMemberRounds: 48,
          avgGroupVsPar: 1.4,
          medianGroupVsPar: 1.0,
          totalPotSum: 960,
          maxPot: 160,
        },
        bestScores: [
          {
            roundId: MOCK_ROUND_ID,
            score: 68,
            courseName: 'Augusta National (Mock)',
            roundDate: mockRound.roundDate,
            players: [
              { golferId: mockGolfers[0].id, fullName: mockGolfers[0].fullName },
              { golferId: mockGolfers[1].id, fullName: mockGolfers[1].fullName },
            ],
          },
        ],
        players: mockGolfers.map((g, i) => ({
          golferId: g.id,
          fullName: g.fullName,
          timesPlayed: 8 - (i % 3),
          wins: Math.max(0, 3 - i),
          closestToHoleCount: i === 0 ? 3 : i === 2 ? 2 : 0,
          totalWinnings: 180 - i * 24,
          netSkinsWinnings: 42 - i * 11,
          avgVsParPerRound: Number((0.4 + i * 0.5).toFixed(1)),
          medianVsParPerRound: Number((0.5 + i * 0.5).toFixed(1)),
        })),
        bestPlayerByAvgVsPar: {
          golferId: mockGolfers[0].id,
          fullName: mockGolfers[0].fullName,
          avgVsParPerRound: 0.4,
        },
        bestPlayerByCth: {
          golferId: mockGolfers[0].id,
          fullName: mockGolfers[0].fullName,
          closestToHoleCount: 3,
        },
        bestTeamsByAvg: [{ teamName: 'Team 1', avgScorePerRound: 69.5 }],
        mostPlayedTeams: [
          {
            members: [
              { golferId: mockGolfers[0].id, fullName: mockGolfers[0].fullName },
              { golferId: mockGolfers[1].id, fullName: mockGolfers[1].fullName },
            ],
            count: 4,
          },
        ],
      });
    }

    if (pathname === `/api/rounds/${MOCK_ROUND_ID}` && method === 'GET') {
      return jsonResponse(mockRound);
    }

    if (pathname === `/api/rounds/${MOCK_ROUND_ID}/scores` && method === 'POST' && init?.body) {
      const parsed = JSON.parse(String(init.body)) as {
        scoresToSubmit: Array<{ teamId: string; holeNumber: number; score: number }>;
      };
      for (const s of parsed.scoresToSubmit) {
        const existing = mockRound.scores.find(
          (row) => row.teamId === s.teamId && row.holeNumber === s.holeNumber,
        );
        if (existing) existing.score = s.score;
        else mockRound.scores.push({ ...s, isSkinWinner: false, skinValueWon: 0 });
      }
      mockRound.status = 'Completed';
      return jsonResponse({
        message: `${parsed.scoresToSubmit.length} score(s) saved (mock).`,
        roundId: MOCK_ROUND_ID,
        scoresProcessedSuccessfully: parsed.scoresToSubmit.length,
        roundStatusAfterSubmit: mockRound.status,
      });
    }

    if (pathname === `/api/rounds/${MOCK_ROUND_ID}/complete` && method === 'POST' && init?.body) {
      const parsed = JSON.parse(String(init.body)) as {
        cthWinnerGolferId: string;
        overallWinnerTeamIdOverride?: string;
      };
      const cthWinner = mockGolfers.find((g) => g.id === parsed.cthWinnerGolferId) ?? mockGolfers[0];
      Object.assign(mockRound, {
        status: 'Finalized',
        cthWinnerGolferId: cthWinner.id,
        cthWinnerGolferName: cthWinner.fullName,
        finalTotalSkinsPayout: 36,
        finalSkinRolloverAmount: 12,
        finalOverallWinnerPayoutAmount: 60,
        finalizedAt: new Date().toISOString(),
        playerPayouts: mockGolfers.map((g, i) => ({
          golferId: g.id,
          fullName: g.fullName,
          teamName: `Team ${Math.floor(i / 2) + 1}`,
          totalWinnings: (i < 2 ? 30 : 0) + (i === 0 ? 12 : 0) + (i < 2 ? 12 : i < 4 ? 6 : 0),
          breakdown: {
            skinsWinnings: i < 2 ? 12 : i < 4 ? 6 : 0,
            cthWinnings: i === 0 ? 12 : 0,
            overallWinnings: i < 2 ? 30 : 0,
          },
        })),
      });
      return jsonResponse({ roundId: MOCK_ROUND_ID, message: 'Round finalized (mock).' });
    }

    return originalFetch(input, init);
  };
}
