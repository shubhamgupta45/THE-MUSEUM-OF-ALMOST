"use client";
import type { World } from "../lib/schema";
import { useState } from "react";
export function Media({
  asset,
  hero = false,
}: {
  asset: World["assets"][number];
  hero?: boolean;
}) {
  const [error, set] = useState(false);
  return error ? (
    <span className="missing">{asset.alt} · Image unavailable</span>
  ) : (
    <img
      ref={(node) => {
        if (node?.complete && !node.naturalWidth) set(true);
      }}
      alt={asset.alt}
      src={asset.path}
      width={asset.width}
      height={asset.height}
      loading={hero ? "eager" : "lazy"}
      fetchPriority={hero ? "high" : "auto"}
      onError={() => set(true)}
    />
  );
}
