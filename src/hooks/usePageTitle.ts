import { useIonViewWillEnter, useIonViewWillLeave } from '@ionic/react';
import { useEffect, useRef } from 'react';

/**
 * Sets the browser tab title while the page is shown ("Ako jeleň – Spevník"). Ionic keeps
 * visited pages mounted, so the title follows Ionic's page lifecycle rather than mounting.
 */
export function usePageTitle(title: string | undefined) {
  const full = title ? `${title} – Spevník` : 'Spevník';
  const active = useRef(false);
  const latest = useRef(full);
  latest.current = full;

  useIonViewWillEnter(() => {
    active.current = true;
    document.title = latest.current;
  });
  useIonViewWillLeave(() => {
    active.current = false;
  });
  // The title can change while the page is shown, e.g. once the data has loaded.
  useEffect(() => {
    if (active.current) document.title = full;
  }, [full]);
}
