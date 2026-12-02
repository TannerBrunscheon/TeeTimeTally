# 013 — .NET 11 / C# 15 Adoption: Union Types & `using` Expressions

> **Status:** Todo  
> **Scope:** `TeeTimeTally.API`, `TeeTimeTally.Tests`, `build/Dockerfiles/API.Dockerfile`, `.github/workflows/build.yml`  
> **Target:** `.NET 11` (C# 15) / `.NET 12` LTS

---

## 1. Release Strategy: `.NET 11` (STS) vs `.NET 12` (LTS)

TeeTimeTally currently targets `.NET 10` LTS (`net10.0`).
- **`.NET 11` (C# 15, STS):** Introduces language-level **closed `union` types** with compiler-enforced exhaustive `switch` matching. Can be adopted in `test` if you want C# 15 features early.
- **`.NET 12` (LTS):** The next Long-Term Support release after `.NET 10`. Includes C# 15 `union` types plus the next LTS support window for production (`API.Dockerfile`, `Tests.csproj`, `.github/workflows/build.yml`).

---

## 2. Where C# 15 `union` Types Improve `TeeTimeTally.API`

### 2.1 Formula & Financial Validation (`FinancialValidationService.cs`)
**Current state:**
- `EvaluateFormulaAsync` returns `(bool, decimal)` (`FinancialValidationService.cs:79-80`).
- `ValidateConfigurationAsync` returns `(bool IsValid, List<string> Errors)` (`FinancialValidationService.cs:23`).
- `FinancialSimulationRow` carries `bool IsValid, string? ErrorMessage` (`FinancialValidationService.cs:13-14`).

**With C# 15 `union` types:**
```csharp
public record FormulaValue(decimal Amount);
public record FormulaError(string Message);
public union FormulaEvaluationResult(FormulaValue, FormulaError);

public record ValidSimulationRow(
    int PlayerCount, decimal TotalPot, decimal SkinValue,
    decimal TotalPotentialSkins, decimal CthPayout, decimal RemainingForWinner);
public record InvalidSimulationRow(int PlayerCount, decimal TotalPot, string ErrorMessage);
public union SimulationRowOutcome(ValidSimulationRow, InvalidSimulationRow);
```
- Eliminates nullable `ErrorMessage` and `(bool, decimal)` tuples.
- Exhaustive `switch` expressions guarantee the compiler catches unhandled error cases at build time.

### 2.2 Endpoint & Domain Operation Outcomes (`Endpoints/*`)
**Current state:**
Endpoints like `CreateGolferEndpoint.cs`, `UpdateGroupEndpoint.cs`, `SetGroupMemberScorerStatusEndpoint.cs`, and `CompleteRoundEndpoint.cs` interleave Dapper queries, `try/catch (NpgsqlException)`, and multiple `await Send.ResultAsync(TypedResults.Problem(...))` calls across branches.

**With C# 15 `union` types:**
Move database/domain operations into focused handlers/services returning closed outcome unions:
```csharp
public record GolferCreated(GolferResponse Golfer);
public record DuplicateActiveEmail(string Email);
public record InvalidGolferInput(IReadOnlyDictionary<string, string[]> Errors);
public union CreateGolferOutcome(GolferCreated, DuplicateActiveEmail, InvalidGolferInput);
```
Then the FastEndpoints `HandleAsync` method maps the outcome with a single exhaustive `switch` expression:
```csharp
var result = await handler.CreateAsync(req, ct);
await Send.ResultAsync(result switch
{
    GolferCreated c => TypedResults.Created($"/api/golfers/{c.Golfer.Id}", c.Golfer),
    DuplicateActiveEmail d => TypedResults.Problem(
        title: "Conflict", detail: $"Email '{d.Email}' is already in use.", statusCode: 409),
    InvalidGolferInput v => TypedResults.ValidationProblem(v.Errors)
});
```

### 2.3 Round Finalization & Payout Calculation (`CompleteRoundEndpoint.cs` / `RoundPayoutCalculator`)
**Current state:**
`CompleteRoundEndpoint.cs` mixes round state checks (`SetupComplete` / `InProgress` / `Completed`), score completeness validation, and payout calculation inline.

**With C# 15 `union` types:**
```csharp
public record PayoutComputed(CompletedRoundSummary Summary);
public record RoundAlreadyCompleted(Guid RoundId);
public record IncompleteRoundScores(IReadOnlyList<string> MissingDetails);
public union RoundCompletionOutcome(PayoutComputed, RoundAlreadyCompleted, IncompleteRoundScores);
```
Makes payout calculation pure, unit-testable in `TeeTimeTally.Tests`, and impossible to mis-map in HTTP responses.

---

## 3. Where `using` Declarations & Expressions Simplify `TeeTimeTally.API`

### 3.1 Repeated Connection & Transaction Boilerplate in Endpoints
**Current state:**
Across 30+ endpoints (e.g., `UpdateGroupEndpoint.cs`, `RemoveGolfersFromGroupEndpoint.cs`, `SetGroupMemberScorerStatusEndpoint.cs`, `CompleteRoundEndpoint.cs`), handlers repeat:
```csharp
await using var connection = await _dataSource.OpenConnectionAsync(ct);
await using var transaction = await connection.BeginTransactionAsync(ct);
```
And FluentValidation validators (`UpdateGroupEndpoint.cs:85,93,103`, `SetGroupMemberScorerStatusEndpoint.cs:61,70,78`, `AddGolfersToGroupEndpoint.cs:53,65`) open separate `await using var connection` instances per validation rule.

**Improvement:**
- Combine `using` declarations / scoped `await using` helpers (e.g., a lightweight `DbSession` or `ExecuteInTransactionAsync` returning a C# 15 `union` outcome) so connection & transaction lifetimes are managed in one place and validators share a single scoped connection per request.
- Where disposable resources or streams are unwrapped from a union case (e.g. export/report generation), combine pattern-matched `switch` arms with tight `using` scopes so disposal is deterministic without nested `try/finally` blocks.

---

## 4. Acceptance Criteria (When Upgrading)
- [ ] Decide target framework: `.NET 11` (STS) vs `.NET 12` (LTS) in `TeeTimeTally.API.csproj`, `TeeTimeTally.Tests.csproj`, `API.Dockerfile`, and `.github/workflows/build.yml`.
- [ ] Refactor `FinancialValidationService` to return C# 15 `union` outcomes with exhaustive `switch` expressions.
- [ ] Refactor `RoundPayoutCalculator` (extracted in Card `012`) and high-churn endpoints (`CreateGolfer`, `UpdateGroup`, `CompleteRound`) to return closed `union` outcomes.
- [ ] Consolidate repeated `OpenConnectionAsync` / `BeginTransactionAsync` `await using` boilerplate via a shared `DbSession` / transaction helper.
- [ ] `dotnet test TeeTimeTally.sln` passes with 0 warnings/errors.
