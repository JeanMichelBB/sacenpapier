---
title: The Monitoring Pi Was Wearing Out Its SD Card
date: 2026-11-22
duration: ongoing degradation, ~38 days to notice
tags: [Homelab, Prometheus, Raspberry Pi, Reliability, Monitoring]
---

## What happened

The Raspberry Pi running the fleet's monitoring stack (Prometheus, Loki, Tempo, Uptime
Kuma) had written roughly 650GB to its microSD card in 38 days — about 17GB a day,
onto hardware that is not built for that kind of sustained write load.

## Root cause

Prometheus was holding 136,000 active time series at roughly 8,400 samples per second,
and about two-thirds of those series were duplicates. Two separate scrape jobs — one for
`kubelet`, one for `k3s-apiserver` — were both exporting the same apiserver/etcd
histogram buckets, because k3s's kubelet re-exports them itself. That's 48,000 and
43,000 series respectively, almost none of which backed any actual alert rule. On top of
that, retention was set generously across the board: 90 days for Prometheus, 180 days
each for Loki and Uptime Kuma's heartbeat history.

A second, unrelated bug compounded it: promtail's position-tracking file wasn't on a
persistent volume, so every time a container got recreated, promtail forgot where it had
left off and re-read that container's entire log history from the start.

## Fix

- Scrape interval widened from 15s to 60s.
- Dropped the duplicate `*_bucket` series from the `kubelet` job at scrape time, keeping
  only the `k3s-apiserver` job's copy.
- Prometheus retention cut from 90 days to 15, with a 40GB size cap as a hard backstop.
- Loki retention cut from 180 days to 14; Uptime Kuma's heartbeat history from 180 days
  to 30, which meant purging about 4.9 million stale heartbeat rows (done in batches to
  avoid locking the database for an extended stretch).
- Moved promtail's position file onto a persistent volume so a container recreate no
  longer means a full log replay.

## Prevention

The underlying fix that actually stops this from recurring with a new SSD is covered
separately — see the update on moving monitoring data off the SD card entirely. This
postmortem is really about the series-cardinality side of it: 136k series was never a
deliberate decision, it accumulated from two scrape jobs quietly overlapping. Worth a
periodic check of series count and growth rate per job, not just total disk use, since
disk use alone didn't make the duplication obvious until the write volume itself became
the symptom.
