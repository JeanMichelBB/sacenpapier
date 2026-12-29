"use client";

import { useEffect, useRef, useState } from "react";
import { Project } from "@/data/projects";
import { Lang } from "@/lib/strings";

type Props = {
  project: Project;
  lang: Lang;
};

export function ProjectPreview({ project, lang }: Props) {
  return (
    <div className="border-t border-zinc-200 dark:border-zinc-800">
      <div className="py-3">
        <div className="font-mono text-xs text-zinc-400 dark:text-zinc-600">{project.url.replace("https://", "")}</div>
        <p className="mt-1.5 text-sm text-zinc-600 dark:text-zinc-400">{project.description[lang]}</p>
      </div>
      <ScaledFrame src={project.url} title={project.name} />
    </div>
  );
}

const DESKTOP_REF = { w: 1280, h: 720 };
const MOBILE_REF = { w: 390, h: 693 };

function ScaledFrame({ src, title }: { src: string; title: string }) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(1);
  const [ref, setRef] = useState(DESKTOP_REF);
  // Cache-bust so visitors always see the currently-deployed app instead of a
  // browser-cached snapshot from a previous visit. Starts equal to src (so SSR
  // and the client's first render match) and is only set client-side, after
  // hydration — computing it during render would use Date.now() at two
  // different instants on the server and the client, causing a hydration
  // mismatch on the iframe's src.
  const [bustedSrc, setBustedSrc] = useState(src);
  useEffect(() => {
    setBustedSrc(`${src}${src.includes("?") ? "&" : "?"}_t=${Date.now()}`);
  }, [src]);

  useEffect(() => {
    function update() {
      const isDesktop = window.matchMedia("(min-width: 640px)").matches;
      const next = isDesktop ? DESKTOP_REF : MOBILE_REF;
      setRef(next);
      if (containerRef.current) {
        setScale(containerRef.current.clientWidth / next.w);
      }
    }
    update();
    window.addEventListener("resize", update);
    return () => window.removeEventListener("resize", update);
  }, []);

  return (
    <div
      ref={containerRef}
      className="relative aspect-[9/16] overflow-hidden bg-zinc-50 sm:aspect-video dark:bg-zinc-950"
    >
      <iframe
        key={src}
        src={bustedSrc}
        title={title}
        style={{
          width: ref.w,
          height: ref.h,
          transform: `scale(${scale})`,
          transformOrigin: "top left",
          border: "none",
        }}
      />
    </div>
  );
}
