---
name: create-pr
description: Open the pull request for a verified branch. Builds the description from the spec, the commits and the review packet, shows it for approval, then pushes and opens the PR. The push and the PR both go through a permission prompt.
argument-hint: "<TICKET-KEY> [--draft]"
disable-model-invocation: true
---

1. Preconditions: `workflow/reviews/review-<KEY>.md` exists, the working tree is clean, the branch matches the tasks file. If the review is older than the last commit, suggest re-running `/verify-spec`.
2. Draft `workflow/reviews/pr-<KEY>.md`:

```markdown
## <KEY>: <spec title>
Spec: workflow/specs/spec-<KEY>.md | Tasks: <done>/<total>

### Why
### ⚠ Review these first        (copied from the review packet, ranked)
### Acceptance criteria         (one line per AC with its verdict)
### Blast radius
### Merge danger                (door, risk, how to undo)
### How tested                  (only commands that actually ran, ticked if they passed)
### Verify by hand              (unticked boxes)
### Screenshots                 (from Playwright, when the verifier captured them)
```

3. Show the title, target and full description. Ask: "Push and open this PR?" **Wait for an explicit yes.**
4. Push the branch (never `--force`) and open the PR with the GitHub connector or `gh pr create --body-file`. The commit guard hook prompts for both.
5. Report the PR link. Never approve or merge; designated reviewers do that.
