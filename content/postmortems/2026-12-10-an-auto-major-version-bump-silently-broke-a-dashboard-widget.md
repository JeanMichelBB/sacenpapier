---
title: An Auto Major Version Bump Silently Broke A Dashboard Widget
date: 2026-12-10
duration: unknown until noticed
tags: [Homelab, Docker, Dashboard, Watchtower, Reliability]
---

## What happened

The homelab dashboard's system-stats widget for one of the hosts went blank. No alert,
no crash — the underlying container was running fine, it just stopped returning data the
widget could read.

## Root cause

Watchtower, the container that auto-updates images to their latest tag, pulled a new
major version of the stats-exporter image it was watching. That image's own API changed
shape across the major version boundary — but the dashboard widget pointing at it was
pinned to the old API version explicitly in its own config. The container updated itself
successfully; it just stopped being compatible with the thing reading it.

## Fix

Pinned the image to its exact current tag instead of a floating `latest` tag, and
excluded that specific container from Watchtower's scope entirely
(`com.centurylinklabs.watchtower.enable=false`). Auto-updates are genuinely useful for
most of the fleet — this is about one container where "auto-update whenever upstream
ships" and "a widget hard-coded to one API version" were quietly incompatible policies
running at the same time.

## Prevention

This is the direct origin of a convention now applied fleet-wide: any image where a
consumer (a dashboard widget, another service's API client) depends on a specific
version's exact behavior gets explicitly excluded from auto-update and flagged with a
comment explaining why, rather than relying on nobody noticing it needs pinning. The same
pattern was applied again later to another image for the same reason, and it's now a
standard check when adding a new auto-updated container: does anything else in the stack
assume a specific version of this?
