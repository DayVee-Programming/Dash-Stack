import type { ReactNode } from "react";

type Props = { children: ReactNode; label?: string; className?: string; wrapperClass?: string };

export default function ScrollTable({ children, label, className = "", wrapperClass = "" }: Props) {
  return (
    <div className={("table-scroll " + wrapperClass).trim()} tabIndex={0} role={label ? "region" : undefined} aria-label={label}>
      <table className={("data-table " + className).trim()} aria-label={label}>
        {children}
      </table>
    </div>
  );
}
