import { useEffect, useState } from 'react';

const QUERY = '(max-width: 767px)';

/** True on phone-sized screens: menus slide up from the bottom there, elsewhere they open under their button. */
export function useIsPhone(): boolean {
  const [isPhone, setIsPhone] = useState(() => window.matchMedia(QUERY).matches);
  useEffect(() => {
    const media = window.matchMedia(QUERY);
    const update = () => setIsPhone(media.matches);
    media.addEventListener('change', update);
    return () => media.removeEventListener('change', update);
  }, []);
  return isPhone;
}
