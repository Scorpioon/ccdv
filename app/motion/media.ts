import { useEffect, useState } from "react";

/* Shared media-query breakpoints (C1). One source for the desktop split that
   several components read on their first render (SSR-safe: ssrDefault is used
   when there is no window) and then follow on change. */
export const BREAKPOINTS = { desktop: "(min-width: 1024px)" } as const;

/* Reads a media query on the first render (no flash of the wrong layout), then
   follows its changes. `ssrDefault` is the value used when there is no window. */
export function useMedia(query: string, ssrDefault: boolean): boolean {
  const [matches, setMatches] = useState(() =>
    typeof window === "undefined" || typeof window.matchMedia !== "function"
      ? ssrDefault
      : window.matchMedia(query).matches,
  );

  useEffect(() => {
    if (typeof window === "undefined" || typeof window.matchMedia !== "function") return;
    const list = window.matchMedia(query);
    const update = () => setMatches(list.matches);
    update();
    list.addEventListener("change", update);
    return () => list.removeEventListener("change", update);
  }, [query]);

  return matches;
}
