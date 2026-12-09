"use client";

import React from "react";
import { useRouter } from "next/navigation";
import { GalaxyDrawingStudio } from "@academy/ui";

export default function StudioPage() {
  const router = useRouter();
  return (
    <main>
      <GalaxyDrawingStudio onTransitionToObservation={() => router.push("/observe/ngc-1300")} />
    </main>
  );
}
