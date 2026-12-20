import { useIonAlert, useIonLoading, useIonToast } from '@ionic/react';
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
      /** A longer toast with a "Späť" button that runs `onUndo`. */
      undoable: (message: string, onUndo: () => void) =>
        present({
          message,
          duration: 8000,
          position: 'bottom',
          positionAnchor: focusMode ? undefined : 'app-tab-bar',
          buttons: [{ text: 'Späť', role: 'undo', handler: onUndo }],
        }),
    };
  }, [present, focusMode]);
}

/** True while any `useApiAction` action runs, app-wide, so two actions never overlap. */
let actionRunning = false;

/**
 * Runs a change against the API behind a blocking overlay ("Ukladám…"), so the user sees that
 * something is happening and cannot click twice. Errors become a toast; resolves to `true` on
 * success. A call made while another action is still running is ignored (resolves to `false`).
 *
 * `await run('Ukladám…', async () => { await updatePlaylist(…); await refresh(); }, 'Uložené')`
 */
export function useApiAction() {
  const [presentLoading, dismissLoading] = useIonLoading();
  const notify = useNotify();

  return useCallback(
    async (message: string, action: () => Promise<unknown>, successMessage?: string): Promise<boolean> => {
      if (actionRunning) return false;
      actionRunning = true;
      try {
        await presentLoading({ message, backdropDismiss: false, keyboardClose: true });
        await action();
        if (successMessage) notify.success(successMessage);
        return true;
      } catch (err) {
        notify.error(err);
        return false;
      } finally {
        actionRunning = false;
        await dismissLoading();
      }
    },
    [presentLoading, dismissLoading, notify],
  );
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
