import { notFound } from "next/navigation";
import { getProvenanceById } from "@academy/content";
import { ObservationExplorer } from "@academy/ui";

export default function ObserveNgc1300Page() {
  const provenance = getProvenanceById("hst-acs-ngc1300-opo0501a");
  if (!provenance) notFound();
  return (
    <main>
      <ObservationExplorer provenance={provenance} imageSrc={provenance.localAssetPath} />
    </main>
  );
}
