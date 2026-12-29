import { ArrowDown, ArrowUp, ArrowUpDown } from "lucide-react";

type Props = {
  label: string;
  direction?: "ascending" | "descending";
  onSort?: () => void;
};

export default function SortHeader({ label, direction, onSort }: Props) {
  const Icon = direction === "ascending" ? ArrowUp : direction === "descending" ? ArrowDown : ArrowUpDown;
  return (
    <th scope="col" aria-sort={direction}>
      {onSort ? (
        <button className="inline-flex items-center gap-1 whitespace-nowrap" onClick={onSort}>
          {label}<Icon size={14} aria-hidden="true" />
        </button>
      ) : label}
    </th>
  );
}
