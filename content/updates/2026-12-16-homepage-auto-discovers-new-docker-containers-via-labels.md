---
title: Homepage Auto Discovers New Docker Containers Via Labels
date: 2026-12-16
tags: [Homelab, Docker, Dashboard]
---

## What shipped

New containers now show up on the homelab's dashboard (Homepage) automatically, picked
up directly from Docker labels, instead of needing a manual config file edit every time
something new gets deployed.

## Why

The dashboard's config already had every existing service defined by hand, but that
meant a new container was invisible until someone remembered to go add it. Homepage
already had the Docker socket mounted and a provider configured for exactly this
use case — it just wasn't being used for anything that didn't already have a manual
entry.

## How it's set up

Any container can opt in with a handful of `homepage.*` labels in its own compose
block — group, name, icon, link, and optionally a live widget type and URL. Homepage
reads these straight off the Docker socket it already has mounted read-only, so a new
container just needs its labels and a `docker compose up -d`; nothing on the dashboard
side needs touching or restarting.

Retrofitted onto one container that had been running with no dashboard entry at all
(a system-stats sidecar) to confirm it actually works end-to-end — it appeared under the
right group with the right widget with zero manual config changes. Existing services
with richer widgets (API-key auth, custom field mappings) stay on the old manual config
for now, since those are more awkward to express purely as labels and already work.

## What's next

Worth revisiting whether the handful of richer manually-configured widgets are worth
porting to labels too, once there's a concrete need to touch one of them anyway — no
reason to migrate something that isn't broken.
