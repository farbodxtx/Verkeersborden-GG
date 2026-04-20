import type { ReactNode } from "react";

interface FeatureGridProps {
  columns?: 2 | 3;
  children: ReactNode;
}

export function FeatureGrid({ columns = 3, children }: FeatureGridProps) {
  return (
    <div className={`gg-feature-grid gg-feature-grid--cols-${columns}`}>
      {children}
    </div>
  );
}
