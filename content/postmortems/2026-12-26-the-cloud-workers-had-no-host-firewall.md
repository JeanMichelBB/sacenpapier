---
title: The Cloud Workers Had No Host Firewall
date: 2026-12-26
duration: ~16 days unnoticed
tags: [OCI, Security, Networking, k3s]
---

## What happened

Both Oracle Cloud k3s workers ran without their host firewall. The rules file existed and
looked right, but the kernel had never loaded it after the last boot on 2026-12-10. The
`INPUT` chain accepted everything. A read-only audit on 2026-12-24 found it.

## Root cause

`iptables-restore` failed at boot with exit code 4. The unit failed once, nothing alerted on
it, and the machine kept working normally. A missing firewall has no symptom. The rules
file also still held old k3s rules.

## Fix

Replaced the `iptables-restore` units with a small `nftables` service on both nodes. It owns
its own table (`inet hostfw`), so it does not touch the rules that k3s, flannel and
Tailscale manage. It filters only traffic to the node itself and rejects what it does not
allow.

## Prevention

A rules file on disk is not a running firewall. An audit now has to read the live ruleset,
not the file. Keeping the firewall in its own table also means a k3s change cannot make the
whole ruleset fail to load.
