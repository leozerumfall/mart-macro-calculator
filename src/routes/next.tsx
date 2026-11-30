import { Link, createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/next")({
  head: () => ({
    meta: [{ title: "Neue Seite – Makro-Rechner" }],
  }),
  component: NextPage,
});

function NextPage() {
  return (
    <div className="paper min-h-screen">
      <div className="mx-auto flex w-full max-w-6xl flex-col gap-8 px-5 py-8 sm:px-8 sm:py-12">
        <Link
          to="/"
          className="w-fit rounded-full border border-border bg-background px-4 py-2 text-sm font-medium text-foreground transition-colors hover:border-foreground/35 focus-visible:ring-2 focus-visible:ring-ring/50 focus-visible:outline-none"
        >
          ← Zurück
        </Link>
      </div>
    </div>
  );
}
