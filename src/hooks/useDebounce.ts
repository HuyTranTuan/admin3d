import { useEffect, useState } from "react";

// Verbatim port of admin/src/hooks/useDebounce.js — plain setTimeout, no DOM API involved.
export const useDebounce = <T,>(value: T, delay = 300): T => {
  const [debouncedValue, setDebouncedValue] = useState(value);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedValue(value);
    }, delay);

    return () => {
      clearTimeout(timer);
    };
  }, [delay, value]);

  return debouncedValue;
};

export default useDebounce;
