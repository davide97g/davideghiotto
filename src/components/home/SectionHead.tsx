import type { ReactNode } from "react";

export default function SectionHead({ title, children }: { title: string; children?: ReactNode }) {
  return (
    <div className="mb-7 flex flex-wrap items-end justify-between gap-x-5 gap-y-4">
      <h2 className="display-lg">{title}</h2>
      {children}
    </div>
  );
}
