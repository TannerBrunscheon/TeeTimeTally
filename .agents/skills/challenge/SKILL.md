---
name: challenge
description: >-
  Red-team a TeeTimeTally proposal, SQL migration, authorization change, payout calculation,
  or git diff using an independent critic subagent with a fresh context to uncover bugs,
  edge cases, and hidden assumptions. Read-only.
---

# Challenge

The critique comes from an independent `critic` subagent with a fresh context, defined using [critic.md](../../agents/critic.md). Do not edit files during a challenge.

## Workflow

1. **Write a self-contained brief:** The subagent cannot see this conversation. Include:
   * Exact file paths, proposal sections, or `git diff` scope.
   * Claims, invariants, and edge cases to test (3-role auth boundaries, `date` vs `DateTime` Dapper mapping, 3-player `1/3` decimal rounding, backward compatibility with existing production rows, mobile/tablet Safari behavior).
   * Do **not** include your own opinion so you do not anchor the critic.
2. **Invoke the critic subagent:** Use `define_subagent` with the system prompt in `.agents/agents/critic.md` (`EnableWriteTools: false`) and `invoke_subagent` (or `research` subagent for read-only review).
3. **Weigh the findings:** Verify each finding against the actual code/schema, drop false positives, and report Blocking, Significant, and Minor findings with recommended next steps.
