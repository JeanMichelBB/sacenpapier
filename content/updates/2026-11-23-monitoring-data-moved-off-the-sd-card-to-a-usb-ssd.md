---
title: Monitoring Data Moved Off The SD Card To A USB SSD
date: 2026-11-23
tags: [Homelab, Raspberry Pi, Prometheus, Storage, Reliability]
---

## What shipped

Prometheus, Loki, and Tempo's data now lives on a dedicated USB SSD instead of the
Raspberry Pi's microSD card, with mount options chosen specifically so a missing drive
fails loudly instead of silently.

## Why

The SD card was absorbing roughly 17GB a day of monitoring writes — far more than
microSD hardware is built to sustain long-term. Rather than just reduce the write volume
(done separately, alongside this), moving the data to purpose-built storage removes the
underlying mismatch between workload and media entirely.

## How it's set up

The SSD is mounted with `nofail`, so the Pi still boots normally even if the drive is
ever physically missing — a monitoring host failing to boot because of a monitoring
disk would be its own kind of ironic outage. On the container side, each monitoring
service's compose definition uses `create_host_path: false` for its data volume, which
means a container fails to start rather than silently starting fresh against an empty
directory if the SSD isn't actually mounted. Losing the mount should be loud, not
quietly invisible until someone notices months of gaps in the dashboards.

Verified with a full reboot test: all 14 containers on the host came back up on their
own, Prometheus replayed its write-ahead log cleanly, and all 33 scrape targets reported
healthy within a minute of boot.

## What's next

Getting onto an SSD actually built for sustained writes was step one of fixing this
Pi's storage story — the other half, cutting the actual write volume and retention, is
covered in the companion postmortem on the series-duplication issue that was driving
most of that volume in the first place.
