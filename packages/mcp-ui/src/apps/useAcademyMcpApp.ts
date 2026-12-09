import { useEffect, useState } from "react";
import { App } from "@modelcontextprotocol/ext-apps";

export function useAcademyMcpApp(appName: string) {
  const [app, setApp] = useState<App | null>(null);
  const [hostConnected, setHostConnected] = useState(false);
  const [toolData, setToolData] = useState<unknown>(null);

  useEffect(() => {
    let mounted = true;
    const instance = new App({ name: appName, version: "0.1.0" });
    instance.ontoolresult = (params) => {
      if (!mounted) return;
      setToolData(params.structuredContent ?? params.content ?? null);
    };
    instance
      .connect()
      .then(() => {
        if (!mounted) return;
        setApp(instance);
        setHostConnected(true);
      })
      .catch(() => {
        if (!mounted) return;
        setHostConnected(false);
      });

    return () => {
      mounted = false;
    };
  }, [appName]);

  return { app, hostConnected, toolData };
}
