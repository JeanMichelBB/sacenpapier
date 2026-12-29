---
title: Alert Rules That Could Never Fire
date: 2026-12-28
duration: found in an audit
tags: [Prometheus, Alertmanager, Loki, Monitoring, Alerting]
---

## What happened

The homelab sent many alerts, so I assumed it was well covered. An audit of 15 days showed
both problems at once: the same outage sent two or three messages, and some real failures
could never send one.

## Root cause

- `ContainerDown` waited 300 seconds, but cAdvisor removes a stopped container before that.
  The highest value in 14 days was 287 seconds.
- Three CPU rules tested one core and one mode, not the host. A host at 95% CPU did not fire.
- Backup copies of the rule files sat in the Loki rules folder, so old rules loaded too.
- A route for critical alerts pointed to a paused service: 424 failed calls in about 44 hours.
- Nothing fast reported when the monitoring host itself died.

## Fix

Moved the rule backups out of the folder, removed the dead route, replaced the container
rules with one health rule, added checks for silent jobs and for the monitoring stack, and
added a second machine that watches the monitoring host.

## Prevention

Every rule needs a way to prove that it can fire. A monthly break drill now stops things on
purpose to check that a message arrives. The first run is planned for January 2027.
