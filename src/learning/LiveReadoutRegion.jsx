import { useEffect, useRef, useState } from 'react';

export default function LiveReadoutRegion({ message = '', minIntervalMs = 1500 }) {
  const [announced, setAnnounced] = useState(message);
  const lastAtRef = useRef(0);

  useEffect(() => {
    if (!message) return undefined;
    const now = Date.now();
    const elapsed = now - lastAtRef.current;

    if (elapsed >= minIntervalMs) {
      const id = setTimeout(() => {
        lastAtRef.current = Date.now();
        setAnnounced(message);
      }, 0);
      return () => clearTimeout(id);
    }

    const timer = setTimeout(() => {
      lastAtRef.current = Date.now();
      setAnnounced(message);
    }, minIntervalMs - elapsed);

    return () => clearTimeout(timer);
  }, [message, minIntervalMs]);

  return (
    <div className="sr-only" role="status" aria-live="polite" aria-atomic="true">
      {announced}
    </div>
  );
}
