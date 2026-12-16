import { IonProgressBar } from '@ionic/react';
import { useEffect, useState, useSyncExternalStore } from 'react';
import { getPending, subscribePending } from '../api/client';

/** A thin bar at the top of the screen while any API request is running. */
export function ApiProgress() {
  const busy = useSyncExternalStore(subscribePending, getPending) > 0;
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (!busy) {
      setVisible(false);
      return;
    }
    // Don't flash for requests that finish almost immediately.
    const timer = setTimeout(() => setVisible(true), 200);
    return () => clearTimeout(timer);
  }, [busy]);

  if (!visible) return null;
  return <IonProgressBar className="api-progress" type="indeterminate" aria-label="Načítava sa" />;
}
