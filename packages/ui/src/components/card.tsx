import type { HTMLAttributes } from "react";
import { cx } from "../lib/cx";

export function Card({ className, ...props }: HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cx(
        "rounded-3xl border border-slate-200/80 bg-white shadow-sm shadow-slate-900/[0.03]",
        className,
      )}
      {...props}
    />
  );
}
