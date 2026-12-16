---
title: A USB SSD Kept Resetting Under Write Load
date: 2026-11-23
duration: ~1 day to diagnose
tags: [Homelab, Raspberry Pi, Linux, Storage, Reliability]
---

## What happened

While migrating monitoring data off a worn-out SD card onto a new USB SSD, the SSD
itself started throwing write aborts and USB resets under load — the fix for one
reliability problem briefly introduced another.

## Root cause

The drive was being handled by Linux's default UAS (USB Attached SCSI) driver, and this
particular SSD model has a known UAS compatibility problem: it works fine for light use
but faults under sustained write throughput, which is exactly the workload a monitoring
stack produces continuously.

## Fix

Added a kernel quirk (`usb-storage.quirks=<vendor>:<product>:u`) to the Pi's boot
command line, forcing the drive onto the older, more conservative `usb-storage` driver
instead of UAS for this specific device ID. After the change: a 1GB test file wrote at
192 MB/s and read at 257 MB/s, with zero resets. Verified it survives a reboot, since a
fix that only holds until the next boot isn't a fix.

## Prevention

Quirk flags like this are keyed to a specific USB vendor:product ID, so they're narrow
and low-risk — they don't affect any other device on the bus. The real lesson is
practical: a drive that works fine in casual testing can still fail under the specific
write pattern it's actually going to see in production, so the validation step before
trusting new storage needs to be a sustained write test, not a quick copy.
