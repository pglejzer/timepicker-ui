"use client";

import { usePathname } from "next/navigation";
import { Figurine } from "@/components/figures/figurine";
import { figurineFor } from "@/lib/page-figurines";

export function PageFigurine({ className }: { className: string }) {
  const name = figurineFor(usePathname() ?? "");
  if (!name) return null;

  return (
    <div className={className}>
      <Figurine name={name} />
    </div>
  );
}
