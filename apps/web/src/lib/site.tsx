import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import type { HomepagePayload } from "@linuxdive/shared";
import { fetchHomepage } from "./api";

const SiteContext = createContext<HomepagePayload | null>(null);

export function SiteProvider({ children }: { children: ReactNode }) {
  const [data, setData] = useState<HomepagePayload | null>(null);

  useEffect(() => {
    let active = true;
    fetchHomepage()
      .then((payload) => {
        if (active) setData(payload);
      })
      .catch(() => {
        if (active) setData(null);
      });
    return () => {
      active = false;
    };
  }, []);

  return <SiteContext.Provider value={data}>{children}</SiteContext.Provider>;
}

export function useSite(): HomepagePayload | null {
  return useContext(SiteContext);
}
