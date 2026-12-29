---
title: k3s 1.36 and Longhorn 1.12 Upgrade
date: 2026-12-29
tags: [k3s, Longhorn, Kubernetes, MySQL, ArgoCD]
---

## What shipped

The three-node cluster moved from k3s 1.34 to 1.36, one minor version at a time, and
Longhorn moved from 1.11.1 to 1.12.2. A weekly check now reports new patches and versions
near end of life.

## Why

To stay on supported versions, and to be told before support ends.

## How it's set up

Each step had a fresh backup of the k3s state, a MySQL dump and a Longhorn backup. After
each step: public HTTP codes compared to a baseline, pods ready, all Argo CD apps synced.

The live Longhorn engine upgrade did not finish: the 2-CPU workers had no room for the new
instance managers (`OutOfcpu`). Pausing Argo CD sync, scaling MySQL to zero and upgrading
the engine while detached solved it. MySQL was down for about 6 minutes.

## What's next

Use the offline method for the next Longhorn upgrade. A k3s database restore is still not
tested on this cluster.
