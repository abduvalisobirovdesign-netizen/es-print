import { createFileRoute } from "@tanstack/react-router";
import { EsPrintApp } from "@/components/app/EsPrintApp";

export const Route = createFileRoute("/")({
  validateSearch: (s: Record<string, unknown>): { error?: string; error_description?: string } => {
    const out: { error?: string; error_description?: string } = {};
    if (typeof s["error"] === "string") out.error = s["error"];
    if (typeof s["error_description"] === "string") out.error_description = s["error_description"];
    return out;
  },
  head: () => ({
    meta: [
      { title: "ES PRINT — vizitka, buklet va brendli mahsulotlar" },
      { name: "description", content: "Vizitka, buklet, futbolka, kepka va akril menu: soniga qarab narxlar, onlayn buyurtma va hamkor brendlar. ES PRINT, Andijon." },
      { property: "og:title", content: "ES PRINT — vizitka, buklet va brendli mahsulotlar" },
      { property: "og:description", content: "24/7 onlayn buyurtma. O'zbekiston bo'ylab yetkazib berish." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

function Index() {
  const search = Route.useSearch();
  return <EsPrintApp authError={search.error ? (search.error_description ?? "Kirish yakunlanmadi") : null} />;
}
