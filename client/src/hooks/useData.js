import { useEffect, useState } from 'react';
export function useData(load) {
  const [state, set] = useState({});
  const [version, change] = useState(0);
  useEffect(() => {
    let live = true;
    set({});
    load()
      .then((data) => {
        if (live) set({ data });
      })
      .catch((error) => {
        if (live) set({ error: error.message });
      });
    return () => {
      live = false;
    };
  }, [load, version]);
  return { ...state, reload: () => change((n) => n + 1) };
}
