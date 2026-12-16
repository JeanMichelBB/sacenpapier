---
title: Homelab Alerts Get LLM Triage Instead Of Just Forwarding
date: 2026-12-16
duration: ~3h
tags: [Hermes Agent, Local LLM, Prometheus, Alerting, Homelab]
---

## What shipped

Alertmanager alerts used to go straight to Telegram as a templated one-liner. Now they
go through Hermes (the homelab's local LLM agent) first: it reads the alert's labels and
annotations, queries Prometheus and checks container logs for context, and sends its own
actual diagnosis instead of a fixed template.

Proof it's really reasoning and not just dressing up a forward: fed it a real, currently
firing alert (a noisy container repeatedly failing to report stats), and it came back
having actually checked the container's logs, found the exact error, matched it to a
known upstream GitHub issue, and said plainly that no action was needed — a false alarm,
not a real problem. A templated forward would have just said the container was
unhealthy and left it at that.

## Why

Most of this homelab's alerts aren't really alerts — they're reminders of things already
known to be noisy, or they need one extra lookup (a metric, a log line) to tell real
trouble from normal variance. Forwarding them verbatim meant doing that lookup by hand,
every time, or tuning the alert thresholds until the real signal got lost in the noise.
Letting the agent do the one extra step it already has the tools for seemed like the
obvious next move.

## How it's set up

The alert-handling webhook route was switched from a "deliver-only" template forward to
a normal agent run: the rendered alert becomes the agent's prompt, and whatever it
actually writes back is what gets delivered.

Giving it something real to check meant adding a dedicated **read-only Prometheus
proxy** in front of the metrics server — Prometheus itself ships with no auth and no
read/write separation at all (config reload, shutdown, and even remote-write are all on
the same unauthenticated port as every query), so the agent gets its own narrow door:
an allowlist of query-type endpoints only, nothing else reachable through it.

Wiring this up surfaced two real bugs in the underlying agent framework, both
pre-existing: a webhook-delivery helper imported two names from another module that
had quietly stopped being exported, so *any* webhook route that reasoned instead of
forwarding verbatim threw an import error on every single event — the "deliver-only"
forwarding path never exercised that code at all, which is presumably why it had gone
unnoticed. The fix went into this install's own build-time patch layer (it already
carries a couple of local patches on top of the upstream image), not just hot-patched
into the running container, and a full image rebuild + container recreation confirmed
the fix survives that, not only a restart.

A separate, smaller bug turned up in the new Prometheus proxy itself: it was blocking
*all* POST requests on the assumption that POST always means a write — but the standard,
most robust way to send a Prometheus query is actually POST with a form body (it avoids
URL-escaping problems with label matchers like `{instance="x"}`), and that's still
read-only no matter the HTTP verb. Fixed to allow POST on the same narrow allowlist as
GET, nothing else.

## What's next

Right now this only covers one alert route. If it keeps producing diagnoses this
accurate, the obvious next step is giving it the same treatment for the other alert
groups, and maybe letting it decide on its own when something actually needs a human
instead of just reporting back either way.
