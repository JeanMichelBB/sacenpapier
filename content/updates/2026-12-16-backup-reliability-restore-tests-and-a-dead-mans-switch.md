---
title: Backup Reliability Restore Tests And A Dead Mans Switch
date: 2026-12-16
tags: [Homelab, Reliability, Monitoring, SQLite, Alertmanager]
---

## What shipped

Three layers of verification on top of the fleet's existing backup scripts: a daily
dead-man's-switch that alerts if a backup hasn't actually committed recently, a weekly
job that restore-tests the actual backup files instead of just trusting they exist, and
a switch from copying live SQLite databases to using SQLite's own online-backup API.

## Why

Found, the same day this shipped, that two of the fleet's backup scripts had been
silently broken — one for 2.5 months, one effectively since it was written — with
nothing anywhere flagging it. A backup script existing and running on a cron schedule
told nobody anything about whether it was actually succeeding. That gap is the whole
point of this update: verify the output, not just the existence of the job.

## How it's set up

**Dead-man's-switch**: a small script checks, per host, the timestamp of the newest git
commit touching that host's backup path and posts an Alertmanager alert if it's older
than the expected interval (26 hours, for a daily job). This is the generic version of
the exact check that would have caught October's silent failure within a day instead of
months.

**Restore tests**: a weekly job that doesn't just check a backup file exists — it
actually tries to use it. For SQLite dumps, that's `PRAGMA integrity_check` against the
backup file itself (not the live database). For tar archives, it's `tar -tzf` to confirm
the archive is actually listable, not truncated. Both post to Alertmanager on failure,
same as the dead-man's-switch.

**Size-delta check**, in the same job: compares each new backup's size against the
previous one and alerts if it dropped sharply (below half) — a backup that's
suspiciously small usually means something wrote less data than it should have, not that
the data genuinely shrank.

**Live SQLite backups**: a couple of backup scripts were taking a snapshot of a database
file while the app using it was still writing to it — safe most of the time, not
guaranteed. Switched those to `sqlite3 .backup`, which uses SQLite's own online-backup
API and is explicitly designed to be safe against concurrent writers. One of the
fleet's existing scripts had already made this exact fix after a real torn-backup
incident; the others hadn't caught up yet.

## What's next

The restore tests currently confirm a backup is structurally valid (parses, passes
integrity checks) — the next step up would be an actual periodic restore into a scratch
environment and a smoke test against the restored data, which catches a narrower class
of bugs the structural checks can't (e.g. a config that *parses* fine but is missing a
field the app actually needs at runtime).
