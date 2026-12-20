import { deletePlaylist, restorePlaylist } from '../api';
import { useData } from '../context/DataContext';
import type { Playlist } from '../types';
import { useApiAction, useConfirm, useNotify } from './useNotify';

/**
 * Asks, deletes the playlist and offers "Späť" for a few seconds. The server only marks a
 * playlist deleted, so it can also be brought back later (POST /update { id, restore: true }).
 * Resolves to `true` when the playlist was deleted.
 */
export function useDeletePlaylist() {
  const { refresh } = useData();
  const confirm = useConfirm();
  const run = useApiAction();
  const notify = useNotify();

  return async (playlist: Playlist): Promise<boolean> => {
    if (!(await confirm(`Naozaj chcete vymazať playlist „${playlist.name.trim()}“?`))) return false;
    const deleted = await run('Mažem playlist…', async () => {
      await deletePlaylist(playlist.id);
      await refresh();
    });
    if (deleted) {
      void notify.undoable(`Playlist „${playlist.name.trim()}“ bol vymazaný`, () => {
        void run(
          'Obnovujem playlist…',
          async () => {
            await restorePlaylist(playlist.id);
            await refresh();
          },
          'Playlist bol obnovený',
        );
      });
    }
    return deleted;
  };
}
