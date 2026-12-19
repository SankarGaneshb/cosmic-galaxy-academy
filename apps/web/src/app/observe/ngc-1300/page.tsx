import { notFound } from "next/navigation";
import { getProvenanceById } from "@academy/content";
import { ObservationExplorer } from "@academy/ui";
import { withBasePath } from "../../../lib/basePath";

export default function ObserveNgc1300Page() {
  const provenance = getProvenanceById("hst-acs-ngc1300-opo0501a");
  if (!provenance) notFound();
  return (
    <main>
      <ObservationExplorer provenance={provenance} imageSrc={withBasePath(provenance.localAssetPath)} />
    </main>
  );
}
