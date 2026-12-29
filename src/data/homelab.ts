// Content for the Documentation tab. Editing this file is the "update the content" step —
// no component/rendering code needs to change when adding or editing an entry.

export type ServiceItem = {
  slug: string;
  name: string;
  detail: string;
  links?: string;
  extLink?: { href: string; label: string };
};

export type Subgroup = { name: string; items: ServiceItem[] };

export type Device = {
  model: string;
  os?: string;
  why: string;
  network?: string;
  subgroups?: Subgroup[];
  items?: ServiceItem[];
};

export type Integration = {
  slug: string;
  name: string;
  detail: string;
  usedIn: { href: string; label: string }[];
};

export const devices: Device[] = [
  {
    model: "HP EliteDesk 800 G2 DM",
    os: "Ubuntu Server 24.04",
    why: "Main server, does two separate jobs, split below.",
    network:
      "Tailscale-only for normal access. k3s Traefik serves the public hostnames. Everything else stays mesh-only.",
    subgroups: [
      {
        name: "k3s control-plane",
        items: [
          {
            slug: "k3s-control-plane",
            name: "k3s control-plane",
            detail:
              "Runs k3s 1.36 with its embedded sqlite datastore and schedules every workload onto the two OCI worker VMs over Tailscale. This is the piece most sensitive to Tailscale relay/connectivity issues: if the mesh degrades to a relay, scheduling and pod-to-pod traffic both suffer. A real incident once saw the sqlite datastore bloat to several GB from revision-history churn on high-frequency keys (leases, Longhorn CRDs), pegging elitedesk's CPU near 100% on essentially idle workload. Fixed by keeping only the latest revision per key, cutting both the database size and CPU load roughly 15x. A handful of watchdogs now run automatically: one restarts Tailscale/k3s on relay issues, one clears stale Longhorn webhook registrations after a restart, one vacuums the sqlite datastore daily to keep it from bloating again. Day-to-day commands and Longhorn maintenance are documented separately rather than repeated here.",
          },
        ],
      },
      {
        name: "Docker stack + personal",
        items: [
          {
            slug: "homepage",
            name: "Homepage",
            detail:
              "The live dashboard, what you actually open from the Mac shortcut for a quick glance at everything. Services are Docker-label auto-discovered rather than hand-maintained in services.yaml, so a new container with the right labels shows up without an edit. Widgets poll live APIs (container management, system stats, LLM usage) directly, so what you see here reflects current state, not a cached snapshot.",
          },
          {
            slug: "gpu-proxy",
            name: "gpu-proxy",
            detail:
              "The LLM gateway: wakes the gaming PC over LAN Wake-on-LAN, reaches it over Tailscale SSH once up, and proxies chat requests to llama.cpp, with Ollama kept as the rollback. Gaming-guarded: it polls the Windows session's lock state over the same SSH connection and refuses inference while a game is actually running, rather than relying on the PC to self-report. Deliberately read-only with respect to Windows' own sleep policy: it used to disable standby/hibernate for the session and run a keep-awake loop, but that subsystem caused two real bugs, so it was removed entirely; Windows' own standby timer is now the sole authority on when it actually sleeps. The model server runs as a real Windows service (via NSSM) rather than a Scheduled Task, after the Scheduled Task approach was confirmed to fail permanently on a cold reboot with nobody logged in interactively.",
          },
          {
            slug: "hermes-bob",
            name: "Hermes / Bob",
            detail:
              "Chat-only assistant. It was the devops agent until December 2026, when it was retired and then restored without any access to the hosts. Alerts and the daily report no longer depend on it.",
          },
          {
            slug: "searxng",
            name: "SearXNG",
            detail:
              "Self-hosted metasearch: aggregates results from other search engines without the tracking, used as a private search backend for other tools in the stack rather than a public-facing service.",
          },
          {
            slug: "minecraft-bedrock",
            name: "Minecraft",
            detail:
              "Bedrock and Java servers in their own Docker Compose project, with backup and allowlist containers. Stopped on purpose since December 2026 to save resources, not decommissioned.",
          },
          {
            slug: "portainer-agent-elitedesk",
            name: "Portainer agent",
            detail:
              "The agent side of Portainer's remote-management model: the actual Portainer UI runs on tspi and manages this host (and others) through this agent, rather than elitedesk running its own standalone instance.",
          },
          {
            slug: "watchtower-elitedesk",
            name: "Watchtower",
            detail:
              "Auto-updates container images on a schedule. Needed an explicit DOCKER_API_VERSION=1.45 env var at one point to stop a Docker API version mismatch error, worth checking first if it starts failing again.",
          },
          {
            slug: "glances-elitedesk",
            name: "Glances",
            detail:
              "System stats exporter, feeds Homepage's CPU/resource widgets for this host. The 'version: 4' field matters in Homepage's widget config, without it the widget shows NaN% instead of real numbers.",
          },
          {
            slug: "cadvisor",
            name: "cAdvisor",
            detail:
              "Per-container resource usage metrics (CPU, memory, network, disk IO per container), scraped by Prometheus on tspi alongside the host-level Glances/node data.",
          },
          {
            slug: "alloy-elitedesk",
            name: "Grafana Alloy",
            detail:
              "Ships this host's Docker logs and syslog to Loki on tspi. Replaced Promtail in December 2026.",
          },
          {
            slug: "nut-exporter",
            name: "NUT exporter + textfile exporter",
            detail:
              "Exposes UPS status (battery charge, load, runtime estimate) from Network UPS Tools as Prometheus metrics, so a power event shows up in the same alerting pipeline as everything else instead of being invisible.",
          },
          {
            slug: "opnsense-metrics-relay",
            name: "opnsense-metrics-relay",
            detail:
              "A socat relay (listens locally, forwards to OPNsense's own metrics port) that exists purely because OPNsense's node_exporter can't be scraped directly from tspi over the network topology in play. This container bridges that gap so OPNsense's metrics still reach Prometheus.",
          },
        ],
      },
    ],
  },
  {
    model: "Beelink ME Pro 2",
    os: "TrueNAS SCALE",
    why: "Highest-impact loss: the single most irreplaceable device in the homelab.",
    network:
      "On the LAN and on Tailscale. elitedesk mounts it over NFS.",
    items: [
      {
        slug: "restic-repository",
        name: "restic repository",
        detail:
          "Encrypted nightly backups of the Docker hosts and the k3s state, with SQL dumps, a weekly restore test and alerts on stale or uncovered data. Important data also goes to Oracle Object Storage.",
      },
      {
        slug: "truenas-backups",
        name: "Backups (k3s, elitedesk, Time Machine)",
        detail:
          "ZFS-snapshotted daily, protects against accidental delete/corruption and ransomware-style mass-change, not disk failure (the mirror RAID1 pool already covers that separately). Added after the 2026-10-14 incident where an .env file went missing with zero backup anywhere and had to be recovered from a single lucky one-off copy. Also the Time Machine target for the Mac.",
      },
    ],
  },
  {
    model: "Protectli Vault V1210",
    os: "OPNsense",
    why: "If it dies, the whole house loses internet/routing immediately.",
    network:
      "LAN only, transparent bridge in front of every other device. Its own Tailscale client is userspace-only on FreeBSD, so its WebUI is exposed via `tailscale serve` instead of a normal Tailscale IP; metrics are relayed through elitedesk (opnsense-metrics-relay) for the same reason.",
    items: [
      {
        slug: "opnsense-firewall",
        name: "Firewall + routing",
        detail:
          "A transparent bridge firewall: every packet on the LAN passes through it, but it isn't acting as a traditional gateway IP for most devices. Its WebUI is reachable over Tailscale via `tailscale serve`, specifically because FreeBSD's Tailscale client is userspace-only and can't get its own mesh IP the normal way. A known upstream bug in its gateway API (opnsense-exporter's current_data_length parse error) is already filtered out of the alert rules so it can't falsely trip them.",
      },
      {
        slug: "cloudflare-ddns",
        name: "Cloudflare DDNS",
        detail:
          "OPNsense keeps the DNS records at Cloudflare pointed at the house's current public IP, which lets a residential connection with no static IP serve the home hostnames.",
      },
    ],
  },
  {
    model: "OCI (Oracle Cloud)",
    os: "2x VM.Standard.A1.Flex, Ubuntu 24.04",
    why: "Not a single device: 2 worker VMs plus the Always Free Object Storage bucket, all part of the same Oracle Cloud account. The actual apps running on these VMs are documented separately under Production, not mixed in here.",
    network:
      "Tailscale-only, each worker on its own Tailscale IP. k3s spans elitedesk's control-plane and these two workers entirely over Tailscale, the one piece most sensitive to Tailscale relay/connectivity issues. Traefik ingress routes *.sacenpapier.org to the right pod once it reaches the cluster.",
    items: [
      {
        slug: "longhorn",
        name: "Longhorn",
        detail:
          "Distributed block storage backing the cluster's PVCs, replicated across the control-plane and both worker nodes. A daily job also backs the volume up to TrueNAS, outside the cluster, and keeps 30 copies.",
      },
      {
        slug: "mysql",
        name: "MySQL",
        detail:
          "A Longhorn-backed PVC workload with its own daily backup job to TrueNAS, separate from Longhorn's in-cluster replication.",
      },
      {
        slug: "oci-host-firewall",
        name: "Host firewall",
        detail:
          "A small nftables service on each worker, in its own table so it does not touch the k3s, flannel or Tailscale rules.",
      },
      {
        slug: "oci-object-storage",
        name: "OCI Object Storage",
        detail:
          "The offsite leg of the homelab's config backup strategy: age-encrypted before anything leaves a host, uploaded via a scoped IAM credential rather than the personal OCI API key, so a leaked server credential can't touch compute/k3s/anything else. Provisioned via its own Terraform project. Always Free tier: 20GB total.",
      },
      {
        slug: "config-backups-bucket",
        name: "homelab-config-backups bucket",
        detail:
          "The actual bucket receiving the daily rclone sync (S3-compatible endpoint, explicit region required or the signature check fails) from both elitedesk and tspi's backup scripts. A stale 5.6GB leftover file once nearly doubled this bucket's size for months before being caught and removed.",
      },
      {
        slug: "oci-quota-check",
        name: "check_oci_backup_quota.sh",
        detail:
          "A daily script (runs right after the sync, so it reflects current size) that fires an alert if the bucket crosses 80% of the 20GB free-tier limit, built directly in response to the 5.6GB near-miss, so the next one gets caught automatically instead of by luck.",
      },
    ],
  },
  {
    model: "Raspberry Pi 4 Model B",
    os: "Debian 13",
    why: "Lower impact: if it dies, you lose visibility into problems, nothing else actually stops.",
    network: "Tailscale only, no LAN fallback documented. Scrapes every other host's metrics over Tailscale.",
    items: [
      {
        slug: "prometheus",
        name: "Prometheus",
        detail:
          "Scrapes metrics from every host (node_exporter-style data, cAdvisor, Glances, the exporters) and evaluates alerting thresholds, handing anything that fires to Alertmanager.",
      },
      {
        slug: "alertmanager",
        name: "Alertmanager",
        detail:
          "This is where the monitoring stack actually lives, so alert routing is centered here: fired alerts go straight to Telegram, with no agent or LLM in the path, so alerting still works when elitedesk is down. group_by includes alertname/cluster/node plus disk/container/host specifically. Grouping only by the first three once meant multiple alert instances with different per-instance text got bundled into one notification with no text common across the group. Fixed by grouping on the differentiating labels too.",
      },
      {
        slug: "grafana",
        name: "Grafana",
        detail:
          "Dashboards over Prometheus's metrics. Dashboard JSON is exported via Grafana's own API and committed to this repo daily; Grafana's own users/API-keys/alert-rules/datasources live in grafana.db, backed up separately via SQLite's online-backup API (a raw copy risked a torn snapshot on a live database).",
      },
      {
        slug: "loki-ruler",
        name: "Loki + ruler",
        detail:
          "Log aggregation plus Loki's own local rule evaluation engine for log-based alerts. Loads every file in its rules directory as an independently-evaluated rule group. A real bug once came from leftover .bak-timestamp safety copies sitting inside that same directory, meaning 7 historical rule versions were evaluating simultaneously; backups now live outside that directory entirely.",
      },
      {
        slug: "tempo",
        name: "Tempo",
        detail: "Distributed tracing backend, part of the same observability stack as Loki/Prometheus/Grafana.",
      },
      {
        slug: "portainer-tspi",
        name: "Portainer",
        detail:
          "The actual Portainer UI (not just an agent), manages this host plus elitedesk's containers through its agent there. A setup-timeout issue once required a plain restart and completing setup within 5 minutes.",
      },
      {
        slug: "watchtower-tspi",
        name: "Watchtower",
        detail: "Same auto-update role as elitedesk's Watchtower, scoped to this host's containers.",
      },
      {
        slug: "glances-tspi",
        name: "Glances",
        detail: "System stats for this host, same role as elitedesk's Glances instance.",
      },
      {
        slug: "alloy-tspi",
        name: "Grafana Alloy",
        detail:
          "Collects this host's container logs into its local Loki. Replaced Promtail in December 2026.",
      },
      {
        slug: "blackbox-exporter",
        name: "blackbox-exporter",
        detail:
          "Probes endpoints from the outside (HTTP/TCP/ICMP checks) rather than scraping an app's own metrics. It took over the up/down checks of the sites and services from Uptime Kuma, and is also used for things like confirming a service's /ping endpoint actually returns 200 without auth.",
      },
      {
        slug: "graphite-exporter",
        name: "graphite_exporter",
        detail:
          "Accepts metrics in Graphite's plaintext protocol and re-exposes them in Prometheus format, for anything in the stack that only speaks Graphite natively.",
      },
      {
        slug: "opnsense-exporter",
        name: "opnsense-exporter",
        detail:
          "Scrapes OPNsense's own stats (via the metrics relay) into Prometheus. Has a known upstream bug where its gateway API returns inconsistent types for dynamic gateways, already filtered out of the alert rules rather than tripping them.",
      },
    ],
  },
  {
    model: "Gaming PC (custom build, RTX 5080)",
    os: "Windows 11",
    why: "Lowest impact: usually asleep already, only affects local LLM + game streaming.",
    network:
      "Tailscale-only once awake. gpu-proxy on elitedesk wakes it via Wake-on-LAN, then reaches it over Tailscale SSH, the only device woken by broadcast rather than always-on.",
    items: [
      {
        slug: "ollama",
        name: "llama.cpp (gemma4)",
        detail:
          "The local model, woken on demand via gpu-proxy rather than running 24/7, with Ollama kept as the rollback. Gaming-guarded by a simple SSH lock-state poll (is the Windows session locked?) rather than process-detection. This machine is used almost exclusively for gaming, so 'unlocked' and 'actively gaming' are treated as the same signal.",
      },
      {
        slug: "apollo",
        name: "Apollo",
        detail:
          "Game streaming host, a Sunshine fork swapped in during a Windows update in October 2026, binaries are still named sunshine.exe/sunshinesvc.exe, which is expected and not a leftover-cleanup issue.",
      },
    ],
  },
  {
    model: "MacBook Air (M2)",
    os: "macOS 27.3",
    why: "Doesn't run any live homelab service, but losing it means losing the age private key and the admin access needed to manage/recover everything else.",
    network: "On the Tailscale mesh like every other device, plus the credentials used to administer the rest of the fleet.",
    items: [
      {
        slug: "claude-code-session",
        name: "This Claude Code session",
        detail: "SSH reach to every host, used for live queries and deploys.",
      },
      {
        slug: "age-private-key",
        name: "age private key",
        detail: "Decrypts the encrypted offsite backups. Lives only here. The public key is safe to distribute to servers.",
      },
    ],
  },
];

export const production = {
  why: "What's actually deployed and publicly reachable, kept separate from the Homelab devices above for clarity. This is the apps running on top of the OCI VMs, not the infrastructure itself.",
  items: [
    {
      slug: "sacenpapier-hub",
      name: "sacenpapier.org (hub)",
      detail:
        "The portfolio + postmortems site itself, a Next.js app. Pushes straight to main, which triggers a GitHub Actions build → Trivy scan → Docker Hub push → ArgoCD Image Updater write-back → cluster rollout. Deliberately no staging environment for a single-maintainer site this size. The Trivy gate catches known CVEs before a build ships, and ArgoCD's rollback is fast enough that the tradeoff is worth the simpler pipeline.",
      links: "https://sacenpapier.org",
    },
    {
      slug: "x-app",
      name: "x",
      detail: "One of the 5 portfolio apps, own GitHub repo and its own Doppler secrets project, frontend + backend deployed separately in the default namespace.",
    },
    {
      slug: "poproom",
      name: "PopRoom",
      detail: "Portfolio app, own repo + Doppler project, same frontend/backend split and deploy pattern as the other four.",
    },
    {
      slug: "botwhy",
      name: "BotWhy",
      detail: "Portfolio app, own repo + Doppler project, same frontend/backend split and deploy pattern as the other four.",
    },
    {
      slug: "apercu",
      name: "Aperçu",
      detail: "Portfolio app, own repo + Doppler project, same frontend/backend split and deploy pattern as the other four.",
    },
    {
      slug: "debarras",
      name: "Debarras",
      detail:
        "Portfolio app added in November 2026: sort a movie and TV backlog by swiping cards (watched, want to watch, not now), with TMDb as the data source, passkey-only sign-in (WebAuthn, no email or password) and a French/English UI. Own repo + Doppler project, same frontend/backend split and deploy pattern as the other four, with its own database on the shared MySQL. Its health check lives at /health on the API host rather than /api/health like the others.",
    },
    {
      slug: "homelab-dashboard",
      name: "homelab-dashboard",
      detail:
        "A backend and redis deployment that serves hub's live homelab data (k3s nodes and pods) at homelabapi.sacenpapier.org. It has no web UI of its own: the old dashboard frontend is removed.",
    },
    {
      slug: "argocd",
      name: "ArgoCD",
      detail:
        "GitOps controller: watches each app's repo/image tag and rolls out updates automatically. Server, repo-server, applicationset controller, image-updater, dex (auth), redis, and notifications all run as separate pods in their own namespace.",
    },
  ] as ServiceItem[],
};

export const integrations: Integration[] = [
  {
    slug: "ssh",
    name: "SSH",
    detail:
      "Key-based access between hosts in the homelab, used for live queries, deploys, and as the transport gpu-proxy uses to both wake and talk to the gaming PC.",
    usedIn: [
      { href: "#svc-gpu-proxy", label: "gpu-proxy" },
      { href: "#svc-claude-code-session", label: "This Claude Code session" },
      { href: "#svc-ollama", label: "llama.cpp (gaming-guard poll)" },
    ],
  },
  {
    slug: "tailscale",
    name: "Tailscale",
    detail:
      "The mesh network every host communicates over. No service assumes plain LAN reachability except gpu-proxy's Wake-on-LAN broadcast. Also has its own control-plane service coordinating the mesh, separate from the devices themselves.",
    usedIn: [
      { href: "#dev-3", label: "OCI (Oracle Cloud)" },
      { href: "#dev-4", label: "Raspberry Pi" },
      { href: "#dev-5", label: "Gaming PC" },
      { href: "#dev-2", label: "OPNsense (tailscale serve exception)" },
    ],
  },
  {
    slug: "github",
    name: "GitHub",
    detail:
      "Source control for every repo in this homelab: this config/backup repo itself, sacenpapier, oci-terraform-backup, homelab-sacenpapier, and each portfolio app's own repo. Pushes to main trigger GitHub Actions for the production apps.",
    usedIn: [
      { href: "#svc-sacenpapier-hub", label: "sacenpapier.org (hub)" },
      { href: "#svc-argocd", label: "ArgoCD" },
    ],
  },
  {
    slug: "docker-hub",
    name: "Docker Hub",
    detail: "Image registry: GitHub Actions pushes built images here, and both Watchtower and ArgoCD's Image Updater pull from here to roll out updates.",
    usedIn: [
      { href: "#svc-sacenpapier-hub", label: "sacenpapier.org (hub)" },
      { href: "#svc-argocd", label: "ArgoCD" },
    ],
  },
  {
    slug: "cloudflare",
    name: "Cloudflare",
    detail: "DNS provider for sacenpapier.org and all its subdomains. OPNsense updates the records that point at the house's current IP.",
    usedIn: [
      { href: "#svc-cloudflare-ddns", label: "Cloudflare DDNS" },
      { href: "#svc-sacenpapier-hub", label: "sacenpapier.org (hub)" },
    ],
  },
  {
    slug: "doppler",
    name: "Doppler",
    detail: "Secrets management for the k3s portfolio apps only, deliberately kept out of the home Docker stack's critical path so the house doesn't depend on an external SaaS just to start up.",
    usedIn: [
      { href: "#svc-x-app", label: "x" },
      { href: "#svc-poproom", label: "PopRoom" },
      { href: "#svc-botwhy", label: "BotWhy" },
      { href: "#svc-apercu", label: "Aperçu" },
      { href: "#svc-debarras", label: "Debarras" },
    ],
  },
  {
    slug: "telegram",
    name: "Telegram",
    detail: "Where every alert actually lands, sent directly by Alertmanager. Also the chat interface for Hermes/Bob.",
    usedIn: [
      { href: "#svc-alertmanager", label: "Alertmanager (Raspberry Pi)" },
      { href: "#svc-hermes-bob", label: "Hermes / Bob (EliteDesk)" },
    ],
  },
  {
    slug: "openrouter",
    name: "OpenRouter",
    detail: "Cloud LLM API that serves BotWhy's models.",
    usedIn: [{ href: "#svc-botwhy", label: "BotWhy" }],
  },
  {
    slug: "reverse-proxy",
    name: "Traefik + Let's Encrypt",
    detail:
      "k3s's Traefik is the reverse proxy for the public hostnames. A certbot timer on elitedesk renews the Let's Encrypt certificate and loads it into the cluster.",
    usedIn: [{ href: "#svc-k3s-control-plane", label: "k3s control-plane" }],
  },
  {
    slug: "age",
    name: "age",
    detail: "Asymmetric encryption tool used to encrypt every backup before it leaves a host. The private key lives only on the Mac; the public key is safe to distribute to servers.",
    usedIn: [
      { href: "#svc-age-private-key", label: "age private key (Mac)" },
      { href: "#svc-oci-object-storage", label: "OCI Object Storage" },
    ],
  },
  {
    slug: "rclone",
    name: "rclone",
    detail: "Sync tool moving encrypted backups from elitedesk and tspi to OCI Object Storage's S3-compatible endpoint.",
    usedIn: [{ href: "#svc-config-backups-bucket", label: "homelab-config-backups bucket" }],
  },
  {
    slug: "terraform",
    name: "Terraform",
    detail: "Infrastructure-as-code for Oracle Cloud, in two separate projects: the original k3s/OCI compute, and a dedicated one for the Object Storage backup bucket with its own scoped IAM credential.",
    usedIn: [{ href: "#svc-oci-object-storage", label: "OCI Object Storage" }],
  },
  {
    slug: "provisioning",
    name: "Provisioning (Ansible + cloud-init)",
    detail: "How a fresh host gets set up: an Ansible playbook provisions a Minecraft Bedrock server on a new box, and cloud-init user-data automates fresh Ubuntu VM provisioning. Different tools, same job, kept as one section rather than fragmenting it.",
    usedIn: [{ href: "#svc-minecraft-bedrock", label: "Minecraft Bedrock" }],
  },
];
