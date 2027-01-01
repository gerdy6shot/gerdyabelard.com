import CollageSection, { type CollageSectionProps } from "./CollageSection";
import pages from "../../config/collage-pages.json";

export type CollagePageKey = keyof typeof pages;

export default function CollageFromConfig({
  page,
  variant = "section",
}: {
  page: CollagePageKey;
  variant?: "section" | "hero";
}) {
  const entry = pages[page] as Omit<CollageSectionProps, "variant">;
  return <CollageSection {...entry} variant={variant} id={`collage-${page}`} />;
}
