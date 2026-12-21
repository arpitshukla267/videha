import { useEffect, useState } from 'react';
// Store presentation choices only. Never write CRM records or credentials here.
export function useViewPreference<T extends string>(page: string, options: readonly T[]) {
  const key = 'videha.ui.' + page;
  const [view, setView] = useState<T>(() => {
    try {
      const saved = localStorage.getItem(key);
      return options.find((v) => v === saved) ?? options[0];
    } catch {
      return options[0];
    }
  });
  useEffect(() => {
    try {
      localStorage.setItem(key, view);
    } catch {
      /* Storage may be blocked. */
    }
  }, [view, key]);
  return [view, setView] as const;
}
