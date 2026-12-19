import { getChecksForModule, getModuleBySlug, modules } from "@academy/content";
import { KnowledgeCheckCard } from "@academy/ui";
import { notFound } from "next/navigation";

export function generateStaticParams() {
  return modules.map((mod) => ({ moduleSlug: mod.slug }));
}

export default async function ModuleChecksPage({
  params
}: {
  params: Promise<{ moduleSlug: string }>;
}) {
  const { moduleSlug } = await params;
  const mod = getModuleBySlug(moduleSlug);
  if (!mod) notFound();
  const checks = getChecksForModule(moduleSlug);

  return (
    <main style={{ display: "grid", gap: "1rem" }}>
      <h1>Formative Checks: {mod.title}</h1>
      {checks.length === 0 ? (
        <p className="cga-card">No formative checks are attached to this module yet. Continue exploring freely!</p>
      ) : (
        checks.map((chk) => <KnowledgeCheckCard key={chk.id} check={chk} />)
      )}
    </main>
  );
}
