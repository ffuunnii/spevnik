import { useIonAlert, useIonToast } from '@ionic/react';
import { useCallback, useMemo } from 'react';
import { errorMessage } from '../api';
import { useSettings } from '../context/SettingsContext';

/** Toasts for success and failure; errors are translated to a Slovak message. */
export function useNotify() {
  const [present] = useIonToast();
  const { focusMode } = useSettings();

  return useMemo(() => {
    const show = (message: string, color?: string, duration = 1800) =>
      present({
        message,
        color,
        duration,
        position: 'bottom',
        // Sit above the tab bar instead of covering it.
        positionAnchor: focusMode ? undefined : 'app-tab-bar',
      });
    return {
      success: (message: string) => show(message),
      error: (error: unknown) => show(errorMessage(error), 'danger', 4000),
    };
  }, [present, focusMode]);
}

/** `if (await confirm('Naozaj…?')) { … }` – a promise-based confirmation dialog. */
export function useConfirm() {
  const [presentAlert] = useIonAlert();
  return useCallback(
    (message: string, confirmText = 'Vymazať') =>
      new Promise<boolean>((resolve) => {
        void presentAlert({
          header: 'Potvrdiť',
          message,
          buttons: [
            { text: 'Zrušiť', role: 'cancel' },
            { text: confirmText, role: 'confirm', cssClass: 'alert-button-danger' },
          ],
          onDidDismiss: (e) => resolve(e.detail.role === 'confirm'),
        });
      }),
    [presentAlert],
  );
}
