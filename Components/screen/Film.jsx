"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";
import { whenRevealed } from "@/lib/motion/loader";
import css from "@/app/academy/academy.module.css";

// ---- modal shell, shared by the films and the course check ----
export function Modal({ label, onClose, children, wide = false }) {
  const box = useRef(null);
  useEffect(() => {
    const opener = document.activeElement;
    box.current.querySelector("button")?.focus();
    document.documentElement.classList.add("tb-locked");
    const key = (event) => {
      if (event.key === "Escape") onClose();
      if (event.key !== "Tab") return;
      const stops = [...box.current.querySelectorAll("a[href], button:not(:disabled), iframe")];
      if (event.shiftKey && document.activeElement === stops[0]) { event.preventDefault(); stops.at(-1).focus(); }
      else if (!event.shiftKey && document.activeElement === stops.at(-1)) { event.preventDefault(); stops[0].focus(); }
    };
    window.addEventListener("keydown", key);
    return () => { window.removeEventListener("keydown", key); document.documentElement.classList.remove("tb-locked"); opener?.focus?.(); };
  }, [onClose]);
  return createPortal(<div className={css.modal} role="dialog" aria-modal="true" aria-label={label} ref={box} data-lenis-prevent onClick={(event) => { if (event.target === event.currentTarget) onClose(); }}>
    <button type="button" className={`${css.pill} ${css.white} ${css.modalClose}`} onClick={onClose}>Close</button>
    <div className={wide ? css.modalFilm : css.modalBox}>{children}</div>
  </div>, document.body);
}

export function FilmButton({ film, className, children, label }) {
  const [open, setOpen] = useState(false);
  if (!film?.youtube) return null;
  return <>
    <button type="button" className={className} onClick={() => setOpen(true)} aria-label={label}>{children}</button>
    {open && <Modal label={film.title} onClose={() => setOpen(false)} wide>
      <iframe src={`https://www.youtube-nocookie.com/embed/${film.youtube}?autoplay=1&rel=0&playsinline=1`} title={film.title} allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowFullScreen />
    </Modal>}
  </>;
}

// one switch for every background film on the page, remembered for the visit
const PAUSE_EVENT = "academy:films";
const PAUSE_KEY = "avc_films_paused";
function subscribe(run) { window.addEventListener(PAUSE_EVENT, run); return () => window.removeEventListener(PAUSE_EVENT, run); }
function isPaused() { try { return sessionStorage.getItem(PAUSE_KEY) === "1"; } catch { return false; } }
function togglePaused() {
  try { sessionStorage.setItem(PAUSE_KEY, isPaused() ? "0" : "1"); } catch { /* private window */ }
  window.dispatchEvent(new Event(PAUSE_EVENT));
}

// ---- silent looping film ----
// the still shows first and stays on phones, on data saver and under reduced
// motion. the player only exists while it is near the screen.
export function LoopFilm({ film, priority = false }) {
  const box = useRef(null);
  const [live, setLive] = useState(false);
  const [ready, setReady] = useState(false);
  const [able, setAble] = useState(false);
  const paused = useSyncExternalStore(subscribe, isPaused, () => false);
  useEffect(() => {
    if (!film?.youtube || !window.matchMedia("(min-width: 1100px) and (prefers-reduced-motion: no-preference)").matches || navigator.connection?.saveData) return undefined;
    let observer;
    const cancel = whenRevealed(() => {
      setAble(true);
      observer = new IntersectionObserver(([entry]) => { setLive(entry.isIntersecting); if (!entry.isIntersecting) setReady(false); }, { rootMargin: "10%" });
      if (box.current) observer.observe(box.current);
    });
    return () => { cancel(); observer?.disconnect(); };
  }, [film]);
  return <><span className={css.loop} ref={box} aria-hidden="true">
    {film?.poster && <img src={film.poster} alt="" style={{ objectPosition: film.focal }} loading={priority ? "eager" : "lazy"} fetchPriority={priority ? "high" : "auto"} decoding="async" />}
    {live && !paused && <iframe data-ready={ready || undefined} src={`https://www.youtube-nocookie.com/embed/${film.youtube}?autoplay=1&mute=1&loop=1&playlist=${film.youtube}&controls=0&playsinline=1&rel=0&disablekb=1&iv_load_policy=3&fs=0`} title="" tabIndex={-1} allow="autoplay; encrypted-media" onLoad={() => window.setTimeout(() => setReady(true), 2600)} />}
  </span>
    {able && <button type="button" className={css.filmSwitch} onClick={() => { setReady(false); togglePaused(); }}>{paused ? "Play background film" : "Pause background film"}</button>}
  </>;
}
