---
title: Longhorn Backups Stopped Because of an Automatic Fix
date: 2026-12-29
duration: 4 nights without a volume backup
tags: [Longhorn, k3s, Reliability, Monitoring]
---

## What happened

The nightly Longhorn backup of the MySQL volume had no result for 2026-12-24 to 12-27. It
came up during a k3s upgrade, when a manual backup also failed to finish.

## Root cause

The likely cause is a fix from June. After a k3s restart, stale Longhorn webhooks could
deadlock the cluster, so a post-start script deleted them. Longhorn creates the webhooks
again only when `longhorn-manager` starts, and the script did not restart it. Scheduled
jobs restart k3s at 01:40 and 01:50 UTC, before the 05:00 backup. Without the webhooks, a
new backup never completes.

## Fix

The post-start script now restarts `ds/longhorn-manager` after it deletes the webhooks. A
manual backup then completed.

## Prevention

A workaround needs its own check: it can break something far from the problem it solves. A
MySQL dump also runs every night, so the data had a second copy. Longhorn backup failure
was on the list of things that could fail with no alert, and volume health is now checked.
