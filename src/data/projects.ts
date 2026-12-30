export type Role = "frontend" | "backend" | "full-stack";

export type Project = {
  name: string;
  slug: string;
  description: string;
  url: string;
  repoUrl: string;
  tags: string[];
  status: "live" | "wip" | "archived";
  /** Roles this project best demonstrates, most relevant first. Drives the homepage role toggle's sort order. */
  focus: Role[];
};

export const projects: Project[] = [
  {
    name: "x",
    slug: "x",
    description: "A Twitter-like social platform: tweets, retweets, likes, follows, direct messages and notifications.",
    url: "https://x.sacenpapier.org",
    repoUrl: "https://github.com/jeanmichelbb/x",
    tags: ["React", "TypeScript", "FastAPI", "MySQL", "Docker"],
    status: "live",
    focus: ["full-stack", "backend"],
  },
  {
    name: "PopRoom",
    slug: "poproom",
    description: "Real-time multiplayer canvas where users control pixel-art stickmen and pop each other's balloons.",
    url: "https://poproom.sacenpapier.org",
    repoUrl: "https://github.com/JeanMichelBB/PopRoom",
    tags: ["React", "FastAPI", "WebSockets", "Canvas"],
    status: "live",
    focus: ["frontend", "full-stack"],
  },
  {
    name: "BotWhy",
    slug: "botwhy",
    description: "A sarcastic, intentionally unhelpful AI chatbot: pick from 8 models via OpenRouter, pay-as-you-go credits via Stripe, Google OAuth login.",
    url: "https://botwhy.sacenpapier.org",
    repoUrl: "https://github.com/JeanMichelBB/BotWhy",
    tags: ["React", "FastAPI", "OpenRouter", "Stripe", "OAuth"],
    status: "live",
    focus: ["backend", "full-stack"],
  },
  {
    name: "Aperçu",
    slug: "apercu",
    description: "Full-stack event management platform: organizers publish events, speakers and blog posts under admin approval.",
    url: "https://apercu.sacenpapier.org",
    repoUrl: "https://github.com/JeanMichelBB/Apercu",
    tags: ["React", "FastAPI", "MySQL", "JWT", "Docker", "CI/CD"],
    status: "live",
    focus: ["backend", "full-stack"],
  },
  {
    name: "Debarras",
    slug: "debarras",
    description: "Sort your movie and TV backlog by swiping: watched, want to watch or not now. Free, passkey sign-in, TMDb data, FR/EN.",
    url: "https://debarras.sacenpapier.org",
    repoUrl: "https://github.com/JeanMichelBB/debarras",
    tags: ["React", "FastAPI", "MySQL", "WebAuthn", "TMDb", "Docker"],
    status: "live",
    focus: ["full-stack", "backend"],
  },
];
