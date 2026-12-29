import { fetchWithTimeout } from "@/lib/fetchWithTimeout";

const SPECS = [
  { name: "x", url: "https://xapi.sacenpapier.org/openapi.json" },
  { name: "PopRoom", url: "https://poproomapi.sacenpapier.org/openapi.json" },
  { name: "BotWhy", url: "https://botwhyapi.sacenpapier.org/openapi.json" },
  { name: "Aperçu", url: "https://apercuapi.sacenpapier.org/openapi.json" },
  { name: "Debarras", url: "https://debarrasapi.sacenpapier.org/openapi.json" },
];

const METHODS = ["get", "post", "put", "patch", "delete"];

export async function GET() {
  const counts = await Promise.all(
    SPECS.map(async ({ name, url }) => {
      try {
        const res = await fetchWithTimeout(url, { next: { revalidate: 3600 } });
        if (!res.ok) return [name, null];
        const spec: { paths: Record<string, object> } = await res.json();
        const count = Object.values(spec.paths)
          .flatMap((path) => Object.keys(path))
          .filter((key) => METHODS.includes(key)).length;
        return [name, count];
      } catch {
        return [name, null];
      }
    })
  );

  return Response.json(Object.fromEntries(counts));
}
