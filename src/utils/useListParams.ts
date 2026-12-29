import { useSearchParams } from "react-router";

type Changes = Record<string, string | string[] | null>;

export function useListParams() {
  const [params, setParams] = useSearchParams();

  function update(changes: Changes, replace = false) {
    const next = new URLSearchParams(params);
    for (const [key, value] of Object.entries(changes)) {
      next.delete(key);
      if (value === null) continue;
      for (const item of Array.isArray(value) ? value : [value]) next.append(key, item);
    }
    if (next.toString() !== params.toString()) setParams(next, { replace });
  }

  return { params, update };
}

export function pageIndex(params: URLSearchParams, count: number, pageSize: number) {
  const page = Number(params.get("page"));
  const last = Math.max(0, Math.ceil(count / pageSize) - 1);
  return Number.isSafeInteger(page) && page > 0 ? Math.min(page - 1, last) : 0;
}

export function pageParam(index: number) {
  return index > 0 ? String(index + 1) : null;
}
