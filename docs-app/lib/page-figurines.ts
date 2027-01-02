import type { FigurineName } from "@/components/figures/figurine";

// A page takes the figure of the longest address here that holds it.
const BY_PREFIX: Record<string, FigurineName> = {
  "/docs": "runner",
  "/docs/api": "tower",
  "/docs/features": "walker",
  "/docs/guides": "lifter",
  "/docs/advanced": "lifter",
  "/docs/changelog": "sleeper",
  "/docs/whats-new": "sleeper",
  "/docs/roadmap": "sleeper",
  "/docs/migration-guide": "sleeper",
  "/docs/migration-guide-v5": "sleeper",
  "/docs/legacy-migration": "sleeper",
  "/examples": "walker",
  "/examples/themes": "riders",
  "/examples/plugins": "riders",
  "/react": "hugger",
  "/react/examples": "walker",
  "/datepicker": "sheet",
};

export function figurineFor(path: string): FigurineName | undefined {
  // The list of all examples differs from the examples under it.
  if (path === "/examples") return "riders";
  const [longest] = Object.keys(BY_PREFIX)
    .filter((prefix) => path === prefix || path.startsWith(`${prefix}/`))
    .sort((a, b) => b.length - a.length);
  return longest ? BY_PREFIX[longest] : undefined;
}
