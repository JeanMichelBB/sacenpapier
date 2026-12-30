import Image from "next/image";

export function HomeContent() {
  return (
    <div>
      <Image
        src="/img/home-lines.jpg"
        alt="Two thin wavy lines across a teal field"
        width={2000}
        height={2000}
        sizes="(max-width: 768px) 100vw, 720px"
        priority
        className="h-auto w-full rounded-lg"
      />
    </div>
  );
}
