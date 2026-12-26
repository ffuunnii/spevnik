import { useIonViewDidEnter, useIonViewWillLeave } from '@ionic/react';
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { createPortal, flushSync } from 'react-dom';
import { PrintSheet, type PrintJob } from '../components/PrintSheet';

interface PrintContextValue {
  /** Opens the print dialog with exactly these songs. */
  print: (job: PrintJob) => void;
  /**
   * What the browser's own print (Ctrl+P) shows while a page is open, e.g. the current song.
   * `owner` is the page's own token: a page that is left clears only its own default, never
   * one the next page has already set. With no default, Ctrl+P prints the screen as before.
   */
  setDefault: (owner: object, job: PrintJob | null) => void;
}

const PrintContext = createContext<PrintContextValue | null>(null);

/**
 * One print sheet for the whole app, outside ion-app, so Ionic's kept-alive pages never print
 * twice. It is hidden on screen; `html.printing` makes print show it instead of the app.
 */
export function PrintProvider({ children }: { children: ReactNode }) {
  const [job, setJob] = useState<PrintJob | null>(null);
  const [fallback, setFallback] = useState<{ owner: object; job: PrintJob } | null>(null);
  const shown = job ?? fallback?.job ?? null;

  useEffect(() => {
    document.documentElement.classList.toggle('printing', shown !== null);
  }, [shown]);

  useEffect(() => {
    const done = () => setJob(null);
    window.addEventListener('afterprint', done);
    return () => window.removeEventListener('afterprint', done);
  }, []);

  const print = useCallback((next: PrintJob) => {
    // Render the sheet (and the html class) right now, before the dialog takes its snapshot.
    flushSync(() => setJob(next));
    document.documentElement.classList.add('printing');
    window.print();
  }, []);

  const setDefault = useCallback((owner: object, next: PrintJob | null) => {
    setFallback((current) => (next ? { owner, job: next } : current?.owner === owner ? null : current));
  }, []);

  const value = useMemo(() => ({ print, setDefault }), [print, setDefault]);

  return (
    <PrintContext.Provider value={value}>
      {children}
      {createPortal(<div id="print-root">{shown && <PrintSheet job={shown} />}</div>, document.body)}
    </PrintContext.Provider>
  );
}

export function usePrint(): PrintContextValue {
  const ctx = useContext(PrintContext);
  if (!ctx) throw new Error('usePrint must be used inside PrintProvider');
  return ctx;
}

/**
 * Makes Ctrl+P print `job` (memoize it) while this page is the one on screen. For page
 * components only: it follows Ionic's view lifecycle, since left pages stay mounted.
 */
export function usePrintDefault(job: PrintJob | null) {
  const { setDefault } = usePrint();
  const owner = useRef({}).current;
  const [active, setActive] = useState(true);
  useIonViewDidEnter(() => setActive(true));
  useIonViewWillLeave(() => setActive(false));
  useEffect(() => setDefault(owner, active ? job : null), [owner, active, job, setDefault]);
  useEffect(() => () => setDefault(owner, null), [owner, setDefault]);
}
