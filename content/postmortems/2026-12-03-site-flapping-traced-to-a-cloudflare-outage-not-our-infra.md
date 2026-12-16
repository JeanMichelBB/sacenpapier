---
title: Site Flapping Traced To A Cloudflare Outage Not Our Infra
date: 2026-12-03
duration: intermittent, several hours
tags: [Homelab, Networking, Cloudflare, Traefik, Monitoring]
---

## What happened

This site (sacenpapier.org) started throwing intermittent "unreachable" alerts — up one
check, down the next, with no obvious pattern. The instinct was to assume it was the
cluster: a flapping pod, a resource limit, something in the ingress chain.

## Root cause

Not the cluster at all. With Traefik's access logs enabled, the outage windows showed
**zero log entries** — not slow requests, not errored requests, nothing. That's the
important detail: if the cluster's own reverse proxy never sees the request, the problem
is upstream of it, not inside it. Checking Cloudflare's own status page turned up a
"Network Performance Issues in Dallas–Fort Worth" incident that started at the exact
same minute as the first alert.

## Fix

Nothing to fix on this end — the issue resolved itself when Cloudflare's incident did.
The actual work here was diagnostic: ruling out every layer the request chain actually
touches, in order, until the evidence pointed somewhere other than our own
infrastructure.

## Prevention

The reusable part of this isn't a config change, it's the method: when a site flaps,
check whether the request ever arrived at all before assuming it's an application or
cluster problem. An access log with zero entries during the outage window is a
completely different signal than one full of 5xx responses, and it points in the
opposite direction — outward, not inward. Enabling Traefik's access logs (done as part
of this investigation) makes that distinction checkable going forward instead of
guessed at.
