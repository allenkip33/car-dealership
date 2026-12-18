import type { PhotoCredit as Credit, ModelCredit as Model } from "@/types/car";

/** Asks Unsplash for a copy of the right width. Other photo addresses are left as they are. */
export function sized(url: string, width: number): string {
  if (!url.startsWith("https://images.unsplash.com/")) return url;
  const u = new URL(url);
  u.searchParams.set("w", String(width));
  return u.toString();
}

/** Unsplash requires the photographer and Unsplash to be named and linked. */
export function PhotoCredit({ credit, className, example = true }: { credit?: Credit; className?: string; example?: boolean }) {
  if (!credit) return null;
  return (
    <p className={className}>
      {example ? "Example photo of this model by " : "Photo by "}
      <a href={credit.profile} className="underline" rel="noopener">{credit.name}</a> on{" "}
      <a href={credit.site} className="underline" rel="noopener">Unsplash</a>
    </p>
  );
}

/** Creative Commons asks for the title, author, source and licence, each linked. */
export function ModelCredit({ credit, className }: { credit: Model; className?: string }) {
  return (
    <p className={className}>
      3D model,{" "}
      <a href={credit.source_url} className="underline" rel="noopener">{credit.title}</a> by{" "}
      <a href={credit.author_url} className="underline" rel="noopener">{credit.author}</a>,{" "}
      <a href={credit.license_url} className="underline" rel="noopener">{credit.license}</a>. Drag to walk around.
    </p>
  );
}
