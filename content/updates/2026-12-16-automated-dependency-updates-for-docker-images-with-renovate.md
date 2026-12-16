---
title: Automated Dependency Updates For Docker Images With Renovate
date: 2026-12-16
tags: [Renovate, CI/CD, GitHub Actions, Docker, Dependencies]
---

## What shipped

Renovate now runs weekly via GitHub Actions against the fleet's docker-compose repo and
opens real pull requests for outdated Docker image tags — including a priority rule that
flags a handful of deliberately-pinned images as low-priority instead of silently
grouping them with everything else.

## Why

Image versions were being bumped by hand, whenever someone happened to notice. That
means security patches sit unapplied for however long it takes to notice, and there's no
single place to see what's out of date across the whole fleet. Renovate turns that into
a weekly PR queue instead of an ambient, unmeasured lag.

## How it's set up

A GitHub Actions workflow runs `renovatebot/github-action` on a weekly cron and against
manual dispatch. Getting it from "committed" to "actually opening PRs" took six separate
fixes, each found by running it and reading the real failure rather than assuming the
first error was the only one:

1. The original commit adding the workflow had never actually been pushed — it sat on a
   local branch on one host for weeks, invisible to GitHub entirely.
2. The repo setting that lets Actions create and approve pull requests was off by
   default — a workflow can declare `pull-requests: write` all it wants, but this repo
   setting overrides it.
3. The workflow pinned a Renovate action version that doesn't exist (a typo'd major-version
   tag) — GitHub Actions needs an exact resolvable tag, not just a plausible-looking one.
4. The config used a camelCase key for the Docker Compose manager; Renovate's actual
   manager keys are hyphenated.
5. Without `RENOVATE_REPOSITORIES` set explicitly in the environment, the action found
   zero repositories to scan and exited cleanly having done nothing.
6. The default `GITHUB_TOKEN` genuinely cannot complete Renovate's repo-init step — its
   GraphQL query reads repo issues as part of initialization, which that token can't do.
   Needed a fine-grained personal access token, scoped to Contents, Issues, and Pull
   requests, all read-and-write.

Debug logging (`LOG_LEVEL: debug`) was what actually cracked case #6 — the surface-level
error was a generic "platform-unknown-error" with no useful detail; only the debug trace
showed the real GraphQL permission error underneath it.

One more thing that looked like a bug and wasn't: a manual test run appeared to silently
skip PR creation even after everything else was fixed. That turned out to be Renovate
correctly honoring its own configured schedule (`before 6am on monday`) — a mid-week
manual trigger just wasn't within the allowed window. Verified it with a one-off test
(temporarily removing the schedule, confirming PRs opened, then restoring it).

## What's next

A few of the queued updates are major-version bumps with real breaking changes behind
them — one in particular turns a CLI tool into a persistent server with a different
scheduling model entirely. Renovate still opens the PR for visibility, but merging those
needs an actual migration first, not a rubber-stamp.
