---
title: Quieter Alerts With Severity Levels
date: 2026-12-28
tags: [Alertmanager, Prometheus, Monitoring, Alloy, Homelab]
---

## What shipped

Alerts now have three severity levels: `critical` rings, `warning` is silent and repeats
daily, `info` is silent. Alertmanager sends them straight to Telegram.

## Why

Too many messages, several paths for the same outage, and gaps where nothing fired.

## How it's set up

- A dead main server or NAS hides the alerts that follow from it.
- The main server checks the monitoring host every 5 minutes and sends Telegram itself
  after 3 failures.
- Scheduled jobs that produce old, empty or failed output raise an alert.
- Uptime Kuma is retired. Prometheus blackbox probes cover the sites.
- Grafana Alloy replaced Promtail for log shipping.
- No LLM sits between an alert and the phone. This replaces the triage step from 12-16.

## What's next

An outside heartbeat service, so a power or internet cut at home also sends a message.
