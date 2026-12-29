import { Project } from "@/data/projects";

type Props = {
  project: Project;
  selected: boolean;
  onSelect: () => void;
  hideStatus?: boolean;
  liveLabel: string;
  sourceLabel: string;
};

const statusLabel = {
  live: { label: "Live", dot: "bg-green-500" },
  wip: { label: "WIP", dot: "bg-yellow-500" },
  archived: { label: "Archived", dot: "bg-zinc-400" },
};

export function ProjectCard({ project, selected, onSelect, hideStatus, liveLabel, sourceLabel }: Props) {
  const status = statusLabel[project.status];

  return (
    <div
      className={`w-full border-t-2 transition-colors ${
        selected ? "border-[#8f4310]" : "border-zinc-200 hover:border-zinc-400 dark:border-zinc-800 dark:hover:border-zinc-600"
      }`}
    >
      <button onClick={onSelect} className="w-full pt-3 pb-2 text-left">
        <div className="mb-3 flex items-center justify-between gap-3">
          <span className="font-medium text-zinc-900 dark:text-white">{project.name}</span>
          {!hideStatus && (
            <span className="inline-flex shrink-0 items-center gap-1.5 text-xs text-zinc-500">
              <span className={`h-1.5 w-1.5 rounded-full ${status.dot}`} />
              {status.label}
            </span>
          )}
        </div>
        <div className="flex flex-wrap gap-x-3 gap-y-1">
          {project.tags.map((tag) => (
            <span key={tag} className="text-xs text-zinc-500">{tag}</span>
          ))}
        </div>
      </button>
      <div className="flex gap-4 pb-3 text-xs">
        <a
          href={project.url}
          target="_blank"
          rel="noopener noreferrer"
          className="font-medium text-zinc-500 transition-colors hover:text-zinc-900 dark:text-zinc-500 dark:hover:text-white"
        >
          {liveLabel}
        </a>
        <a
          href={project.repoUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="text-zinc-500 transition-colors hover:text-zinc-900 dark:text-zinc-500 dark:hover:text-white"
        >
          {sourceLabel}
        </a>
      </div>
    </div>
  );
}
