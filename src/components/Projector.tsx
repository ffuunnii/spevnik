import { IonIcon } from '@ionic/react';
import { chevronBackOutline, chevronForwardOutline, closeOutline, moonOutline } from 'ionicons/icons';
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { buildSlides } from '../lib/projector';
import type { Song } from '../types';
import './Projector.css';

interface ProjectorProps {
  songs: Song[];
  /** Index (in `songs`) of the song to start with. */
  startSongIndex?: number;
  /** Shown before each song's title in the caption, e.g. the part of the mass. */
  captions?: (string | null)[];
  onClose: () => void;
}

const NEXT_KEYS = ['ArrowRight', 'ArrowDown', 'PageDown', ' ', 'Enter'];
const PREV_KEYS = ['ArrowLeft', 'ArrowUp', 'PageUp', 'Backspace'];
/** Presenter clickers send "." or "b" for "black screen". */
const BLACK_KEYS = ['b', 'B', '.'];
const CONTROLS_HIDE_MS = 2500;

/**
 * Full-screen lyrics for a projector or TV: white text on black, one stanza at a time,
 * as large as fits. Works with a keyboard, a presenter clicker, a mouse or touch.
 */
export function Projector({ songs, startSongIndex = 0, captions, onClose }: ProjectorProps) {
  const slides = useMemo(() => buildSlides(songs), [songs]);
  const [index, setIndex] = useState(() => Math.max(0, slides.findIndex((s) => s.songIndex === startSongIndex)));
  const [black, setBlack] = useState(false);
  const [controls, setControls] = useState(true);
  const stageRef = useRef<HTMLDivElement>(null);
  const textRef = useRef<HTMLDivElement>(null);
  const hideTimer = useRef<number | undefined>(undefined);
  const slide = slides[index];
  // Parents pass a new arrow function on every render; effects must not restart because of that.
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;
  const close = useCallback(() => onCloseRef.current(), []);

  const go = useCallback((delta: number) => {
    setBlack(false);
    setIndex((i) => Math.min(slides.length - 1, Math.max(0, i + delta)));
  }, [slides.length]);

  const showControls = useCallback(() => {
    setControls(true);
    window.clearTimeout(hideTimer.current);
    hideTimer.current = window.setTimeout(() => setControls(false), CONTROLS_HIDE_MS);
  }, []);

  // Full screen while open; leaving full screen (Esc) closes the projector.
  useEffect(() => {
    const root = document.documentElement;
    let entered = false;
    root.requestFullscreen?.().then(() => (entered = true)).catch(() => {});
    const onChange = () => {
      if (entered && !document.fullscreenElement) close();
    };
    document.addEventListener('fullscreenchange', onChange);
    showControls();
    return () => {
      document.removeEventListener('fullscreenchange', onChange);
      window.clearTimeout(hideTimer.current);
      if (document.fullscreenElement) void document.exitFullscreen().catch(() => {});
    };
  }, [close, showControls]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (NEXT_KEYS.includes(e.key)) go(1);
      else if (PREV_KEYS.includes(e.key)) go(-1);
      else if (e.key === 'Home') setIndex(0);
      else if (e.key === 'End') setIndex(slides.length - 1);
      else if (BLACK_KEYS.includes(e.key)) setBlack((b) => !b);
      else if (e.key === 'Escape') close();
      else return;
      e.preventDefault();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [go, close, slides.length]);

  // Largest font size at which the whole stanza fits without wrapping.
  useLayoutEffect(() => {
    const stage = stageRef.current;
    const text = textRef.current;
    if (!stage || !text) return;
    const fit = () => {
      let low = 12;
      let high = 220;
      for (let i = 0; i < 14; i++) {
        const mid = (low + high) / 2;
        text.style.fontSize = `${mid}px`;
        const fits = text.scrollWidth <= stage.clientWidth && text.scrollHeight <= stage.clientHeight;
        if (fits) low = mid;
        else high = mid;
      }
      text.style.fontSize = `${Math.floor(low)}px`;
    };
    fit();
    const observer = new ResizeObserver(fit);
    observer.observe(stage);
    return () => observer.disconnect();
  }, [slide]);

  const onStageClick = (e: React.MouseEvent) => {
    // Left third goes back, the rest forward.
    const rect = (e.currentTarget as HTMLElement).getBoundingClientRect();
    go(e.clientX - rect.left < rect.width / 3 ? -1 : 1);
  };

  if (!slide) return null;
  const isLast = index === slides.length - 1;

  return createPortal(
    <div className="projector" onMouseMove={showControls} onTouchStart={showControls}>
      <div className="projector-stage" ref={stageRef} onClick={onStageClick}>
        <div className={`projector-text${black ? ' hidden' : ''}`} ref={textRef}>
          {slide.lines.length ? slide.lines.map((line, i) => <div key={i}>{line}</div>) : <div>{slide.title}</div>}
        </div>
      </div>
      {!black && (
        <div className="projector-caption">
          {captions?.[slide.songIndex] && `${captions[slide.songIndex]}: `}
          {slide.title}
          {slide.parts > 1 && ` · ${slide.part}/${slide.parts}`}
          {songs.length > 1 && ` · pieseň ${slide.songIndex + 1}/${songs.length}`}
          {isLast && ' · koniec'}
        </div>
      )}
      <div className={`projector-controls${controls ? '' : ' faded'}`}>
        <button onClick={() => go(-1)} disabled={index === 0} aria-label="Späť">
          <IonIcon icon={chevronBackOutline} />
        </button>
        <button onClick={() => setBlack((b) => !b)} aria-label="Čierna obrazovka">
          <IonIcon icon={moonOutline} />
        </button>
        <button onClick={() => go(1)} disabled={isLast} aria-label="Ďalej">
          <IonIcon icon={chevronForwardOutline} />
        </button>
        <button onClick={close} aria-label="Zavrieť projektor">
          <IonIcon icon={closeOutline} />
        </button>
      </div>
    </div>,
    document.body,
  );
}
