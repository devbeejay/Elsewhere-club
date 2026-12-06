import { useEffect, useState } from "react";
import { countries } from "../data/countries.ts";

export interface Region {
  name: string;
  cities: string[];
}

export type RegionList =
  | { status: "none" }
  | { status: "loading" }
  | { status: "ready"; regions: Region[] }
  | { status: "failed"; retry: () => void };

const cache = new Map<string, Promise<Region[]>>();

/** Each country's regions and cities live in their own file, fetched the first time it's picked. */
function loadRegions(code: string) {
  let request = cache.get(code);
  if (!request) {
    request = fetch(`/places/${code}.json`).then((response) => {
      if (!response.ok) throw new Error(`No place list for ${code}`);
      return response.json() as Promise<Region[]>;
    });
    request.catch(() => cache.delete(code));
    cache.set(code, request);
  }
  return request;
}

export function useRegions(code: string): RegionList {
  const hasList = countries.some((country) => country.code === code && country.regions !== false);
  const [attempt, setAttempt] = useState(0);
  const [result, setResult] = useState<{ code: string; list: RegionList } | null>(null);

  useEffect(() => {
    if (!hasList) return;
    let current = true;
    loadRegions(code).then(
      (regions) => current && setResult({ code, list: { status: "ready", regions } }),
      () =>
        current &&
        setResult({
          code,
          list: {
            status: "failed",
            retry: () => {
              setResult(null);
              setAttempt((count) => count + 1);
            },
          },
        }),
    );
    return () => {
      current = false;
    };
  }, [code, hasList, attempt]);

  if (!hasList) return { status: "none" };
  return result?.code === code ? result.list : { status: "loading" };
}
