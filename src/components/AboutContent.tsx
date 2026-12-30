import { Fragment } from "react";
import Link from "next/link";
import { strings } from "@/lib/strings";
import { projects } from "@/data/projects";
import { skills } from "@/data/skills";

export function AboutContent() {
  const t = strings;
  return (
    <div className="flex flex-col gap-8">
      <div>
        <p className="mb-4 text-lg leading-relaxed text-zinc-900">{t.aboutIntro}</p>
        <dl className="grid gap-x-6 gap-y-1 text-sm sm:grid-cols-[5rem_1fr]">
          {t.aboutFacts.map(([label, value]) => (
            <Fragment key={label}>
              <dt className="text-zinc-400">{label}</dt>
              <dd className="mb-2 text-zinc-600 sm:mb-0">{value}</dd>
            </Fragment>
          ))}
        </dl>
      </div>

      <div>
        <h2 className="mb-2 text-sm font-medium text-zinc-500">{t.aboutProjectsTitle}</h2>
        {projects.map((project) => (
          <a
            key={project.slug}
            href={project.url}
            target="_blank"
            rel="noopener noreferrer"
            className="group grid gap-x-6 border-t border-zinc-200 py-3 sm:grid-cols-[5rem_1fr]"
          >
            <span className="text-sm font-medium text-zinc-900 group-hover:underline">{project.name}</span>
            <span className="text-sm text-zinc-600">{project.description}</span>
          </a>
        ))}
      </div>

      <div>
        <h2 className="mb-2 text-sm font-medium text-zinc-500">{t.aboutStackTitle}</h2>
        <div className="flex flex-wrap gap-x-4 gap-y-2">
          {skills.map((skill) => (
            <Link
              key={skill.label}
              href={`/updates?skill=${encodeURIComponent(skill.label)}`}
              className="text-sm text-zinc-600 underline decoration-zinc-200 underline-offset-4 hover:decoration-zinc-500"
            >
              {skill.label}
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
