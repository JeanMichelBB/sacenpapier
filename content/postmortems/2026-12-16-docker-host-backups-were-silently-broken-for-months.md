---
title: Docker Host Backups Were Silently Broken For Months
date: 2026-12-16
duration: ~2.5 months undetected
tags: [Homelab, Reliability, Docker, Git, Monitoring]
---

## What happened

Two of the fleet's Docker hosts had a daily script that commits their compose files and
configs into a git repo as a lightweight backup/recovery mechanism. One host's version
hadn't actually committed anything in **2.5 months**. The other's had, as far as anyone
could tell, **never worked at all**. Neither failure threw a visible error anywhere —
both just quietly stopped doing their job.

I only found this while auditing the repo for an unrelated reason and noticing a
directory structure I didn't recognize. Reading the actual script, instead of assuming
what it did, is what surfaced both bugs.

## Root cause

**Host A's script** uses `set -e`, so the first failed command kills the entire script —
including the final commit/pull/push at the end. Two paths it referenced had quietly
moved out from under it: a directory got renamed at some point, and a config file the
script expected no longer existed at all. Every run since then failed partway through
and exited before ever reaching the commit step. `set -e` is normally the right call for
a script like this (fail loudly, don't commit a half-done backup) — the problem was that
"loudly" here just meant a non-zero exit code sitting in a log file nobody was watching.

**Host B's script** had two separate, unrelated bugs stacked on top of each other:

1. The SSH key it used to reach the host it was backing up had been regenerated at some
   point, and the new public key was never added to that host's `authorized_keys`. Every
   run failed to connect.
2. Once that was fixed, the script's "did anything change?" check used
   `git diff --quiet`, which only detects changes to files git **already tracks**. For a
   script whose entire job is exporting data that's never been committed before, every
   export looked like "no changes" and the commit step was skipped every single time.

Neither host's failure mode produced an error that would have surfaced on its own — no
alert, no missing-file check, nothing. The only thing monitoring the backups was the
assumption that they were running.

## Fix

- Updated Host A's script to the paths' current locations and removed the dead config
  reference.
- Added the missing SSH key to Host B's target `authorized_keys`.
- Replaced Host B's `git diff --quiet` check with `git status --porcelain`, which
  correctly flags new untracked files as a change.
- Host B's script also turned out to never be scheduled anywhere — its own comment
  claimed a cron entry that didn't exist. Added it.
- Extended Host A's coverage: it turned out to be missing several of the host's own
  compose stacks entirely, backing up only a subset of what was actually running.

Verified each fix the same way: ran the script manually, confirmed a real commit landed,
confirmed it pushed.

## Prevention

A script that silently no-ops on failure is worse than one that's visibly broken,
because nobody goes looking for it. Added a daily dead-man's-switch: a separate check
that reads the git log for each host's backup path and alerts if the newest commit is
older than the expected interval. If a backup script breaks again the same way, this
notices within a day instead of months.

Also added a weekly job that restore-tests the actual backup artifacts (SQLite integrity
checks, archive listability) and flags any backup whose size drops sharply from the
previous one — a backup existing and a backup being usable are two different claims, and
only the second one matters during an actual recovery.
