import axios from 'axios';

export const api = axios.create({ baseURL: import.meta.env.VITE_API_URL });

let authToken: string | null = null;
let onUnauthorized: () => void = () => {};

export function setAuthToken(token: string | null) {
  authToken = token;
}

/** Called when the API rejects our token (expired or revoked session). */
export function setUnauthorizedHandler(handler: () => void) {
  onUnauthorized = handler;
}

// Number of requests in flight, for the global progress bar.
let pending = 0;
const pendingListeners = new Set<() => void>();
function setPending(next: number) {
  pending = Math.max(0, next);
  pendingListeners.forEach((l) => l());
}
export const getPending = () => pending;
export function subscribePending(listener: () => void) {
  pendingListeners.add(listener);
  return () => void pendingListeners.delete(listener);
}

api.interceptors.request.use((config) => {
  if (authToken) config.headers.Authorization = `Bearer ${authToken}`;
  setPending(pending + 1);
  return config;
});

api.interceptors.response.use(
  (response) => {
    setPending(pending - 1);
    return response;
  },
  (error) => {
    setPending(pending - 1);
    if (axios.isAxiosError(error) && error.response?.status === 401 && authToken) onUnauthorized();
    return Promise.reject(error);
  },
);

/** A Slovak, user-facing description of a failed request. */
export function errorMessage(error: unknown): string {
  if (axios.isAxiosError(error)) {
    if (!error.response) return 'Nepodarilo sa spojiť so serverom. Ste online?';
    switch (error.response.status) {
      case 401:
        return 'Prihlásenie vypršalo, prihláste sa znova.';
      case 403:
        return 'Na túto akciu nemáte oprávnenie.';
      case 404:
        return 'Položka už neexistuje – možno ju medzitým niekto vymazal.';
      case 413:
        return 'Súbor je príliš veľký (maximum je 4,5 MB).';
    }
    const serverMessage = (error.response.data as { error?: string } | undefined)?.error;
    return `Nastala chyba${serverMessage ? `: ${serverMessage}` : ''}.`;
  }
  return error instanceof Error ? error.message : 'Nastala neznáma chyba.';
}
