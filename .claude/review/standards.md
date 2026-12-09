# Review Standards

Read by reviewers only (`code-reviewer`, `security-reviewer`, `spec-verifier`, and `retro` when it proposes edits). Repo rules override anything here.

## Loop rules

- Review only lines the change touched. Pre-existing code is in scope only when the change makes it worse.
- One exception: a serious pre-existing bug (data loss, crash, security hole) is reported as **Pre-existing** and doesn't block the commit.
- Flag a bug class once, cite its first instance, and list the other sites.
- On a re-review, report only what is new or still unfixed.
- At most 2 nitpicks.
- Every finding cites `file:line` and its source (a rule, a spec line, or this file). A finding you can't cite is a preference: drop it.

## Checks can lie

A green test is evidence only if it could have failed. Flag as **Blocking** when it is the only evidence for a requirement:
- Tautological tests (asserting a value computed by the code under test).
- Mocks that make the test unable to fail.
- Assertions on implementation details (call counts, internal state) where the behaviour is what matters.

## Anti-rationalization

None of these is a reason to approve: "the tests pass", "AI-written code is probably fine", "it's a small diff", "it matches what was there", "the author will fix it later".
