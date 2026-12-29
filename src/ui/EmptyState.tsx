import type { ReactNode } from "react";

type Props = { children: ReactNode; columns?: number; className?: string };

export default function EmptyState({ children, columns, className = "panel px-5 py-10 text-center" }: Props) {
  if (columns) {
    return <tr><td colSpan={columns} className="!text-center"><span role="status">{children}</span></td></tr>;
  }
  return <div className={className} role="status">{children}</div>;
}
