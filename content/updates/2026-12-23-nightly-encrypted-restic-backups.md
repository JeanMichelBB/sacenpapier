---
title: Nightly Encrypted Restic Backups With Restore Tests
date: 2026-12-23
tags: [Homelab, Reliability, MySQL, SQLite, Longhorn]
---

## What shipped

One backup system for the Linux hosts, built on `restic`. All data goes to TrueNAS, and the
important data also goes to Oracle Object Storage. Longhorn volumes are backed up to
TrueNAS every day.

## Why

The older scripts each covered a few known paths, so a new container was silently left out.

## How it's set up

- `discover.py` asks Docker at each run, so new containers and volumes are included.
- Running PostgreSQL, MySQL and MariaDB get a SQL dump. SQLite databases are copied with
  SQLite's own backup function, then checked with `integrity_check`.
- Retention is 14 daily, 12 monthly and 5 yearly versions.
- A restore test runs every week, and a full data read every month.
- Stale, failed or uncovered sources raise an alert.
- The server key cannot remove versions that Oracle keeps.

## What's next

A manual restore from Oracle on another computer, then removal of the old scripts.
