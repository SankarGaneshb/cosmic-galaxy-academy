import { notFound } from "next/navigation";
import {
  getChecksForModule,
  getCitationById,
  getModuleBySlug,
  getProvenanceById,
  modules
} from "@academy/content";
import { ModuleClientView } from "./ModuleClientView";

export function generateStaticParams() {
  return modules.map((mod) => ({ slug: mod.slug }));
}

export default async function ModulePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const mod = getModuleBySlug(slug);
  if (!mod) notFound();

  const citations = mod.citationIds
    .map((id) => getCitationById(id))
    .filter((c): c is NonNullable<typeof c> => Boolean(c));
  const checks = getChecksForModule(mod.slug);
  const ngcProvenance = getProvenanceById("hst-acs-ngc1300-opo0501a");

  return (
    <ModuleClientView
      mod={mod}
      citations={citations}
      checks={checks}
      ngcProvenance={ngcProvenance}
    />
  );
}
