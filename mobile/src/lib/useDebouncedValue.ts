import { useEffect, useState } from 'react';

// value değiştikten delay ms sonra güncellenen kopyasını döner (web'deki hook'un aynısı).
export function useDebouncedValue<T>(value: T, delay: number) {
  const [debounced, setDebounced] = useState(value);

  useEffect(() => {
    const timer = setTimeout(() => setDebounced(value), delay);
    return () => clearTimeout(timer);
  }, [value, delay]);

  return debounced;
}
