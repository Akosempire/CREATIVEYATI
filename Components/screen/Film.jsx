"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";
import { whenCounted, whenRevealed } from "@/lib/motion/loader";
import { FILM_CLIPS } from "@/lib/content/academy-screen";
import PressButton from "./PressButton";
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
    <PressButton tone="white" size="small" className={css.modalClose} onClick={onClose}>Close</PressButton>
    <div className={wide ? css.modalFilm : css.modalBox}>{children}</div>
  </div>, document.body);
}

// plain: the caller's own button look (the big play mark); otherwise a 3D button
export function FilmButton({ film, plain = "", tone = "white", size = "", swap = "", children, label }) {
  const [open, setOpen] = useState(false);
  if (!film?.youtube) return null;
  const show = () => setOpen(true);
  return <>
    {plain ? <button type="button" className={plain} onClick={show} aria-label={label}>{children}</button> : <PressButton tone={tone} size={size} swap={swap} onClick={show}>{children}</PressButton>}
    {open && <Modal label={film.title} onClose={() => setOpen(false)} wide>
      <iframe style={{ aspectRatio: film.ratio || 16 / 9 }} src={`https://www.youtube-nocookie.com/embed/${film.youtube}?autoplay=1&rel=0&playsinline=1`} title={film.title} allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowFullScreen />
    </Modal>}
  </>;
}

// background films can always be stopped. the switch stays out of sight until
// someone reaches it with the keyboard or a screen reader (wcag 2.2.2).
const PAUSE_EVENT = "academy:films";
const PAUSE_KEY = "avc_films_paused";
function subscribe(run) { window.addEventListener(PAUSE_EVENT, run); return () => window.removeEventListener(PAUSE_EVENT, run); }
function isPaused() { try { return sessionStorage.getItem(PAUSE_KEY) === "1"; } catch { return false; } }
function togglePaused() {
  try { sessionStorage.setItem(PAUSE_KEY, isPaused() ? "0" : "1"); } catch { /* private window */ }
  window.dispatchEvent(new Event(PAUSE_EVENT));
}
export function FilmSwitch() {
  const paused = useSyncExternalStore(subscribe, isPaused, () => false);
  return <button type="button" className={css.filmSwitch} onClick={togglePaused}>{paused ? "Play background films" : "Pause background films"}</button>;
}

// our own copy: one element that pauses in place instead of being removed
function Clip({ name, playing }) {
  const video = useRef(null);
  const [ready, setReady] = useState(false);
  useEffect(() => {
    if (playing) video.current?.play().catch(() => {});
    else video.current?.pause();
  }, [playing]);
  return <video ref={video} data-ready={ready || undefined} muted loop playsInline preload="none" disablePictureInPicture tabIndex={-1} onPlaying={() => setReady(true)}>
    <source src={`/films/${name}.webm`} type='video/webm; codecs="vp9"' />
    <source src={`/films/${name}.mp4`} type="video/mp4" />
  </video>;
}

// ---- silent looping film ----
// plays the film itself, on phones too. until it starts, a real frame from the
// video stands in (youtube makes hq2.jpg from the footage), never the cover art.
// fit: "cover" fills any shape; "own" is for a box already in the film's shape.
export function LoopFilm({ film, fit = "cover", priority = false }) {
  const box = useRef(null);
  const [live, setLive] = useState(false);
  const [ready, setReady] = useState(false);
  const paused = useSyncExternalStore(subscribe, isPaused, () => false);
  const id = film?.youtube, clip = FILM_CLIPS[id];
  useEffect(() => {
    if (!id || window.matchMedia("(prefers-reduced-motion: reduce)").matches || navigator.connection?.saveData) return undefined;
    let observer;
    // the hero film starts while the stack is still falling, so it is moving when it opens
    const cancel = (priority ? whenCounted : whenRevealed)(() => {
      observer = new IntersectionObserver(([entry]) => { setLive(entry.isIntersecting); if (!entry.isIntersecting) setReady(false); }, { rootMargin: "10%" });
      if (box.current) observer.observe(box.current);
    });
    return () => { cancel(); observer?.disconnect(); };
  }, [id, priority]);
  const ratio = film?.ratio || 16 / 9;
  return <span className={css.loop} data-fit={fit} ref={box} aria-hidden="true" style={{ "--ratio": ratio }}>
    {clip ? <img src={`/films/${clip}.jpg`} data-photo="" alt="" loading={priority ? "eager" : "lazy"} decoding="async" /> : id ? <img src={`https://i.ytimg.com/vi/${id}/hq2.jpg`} alt="" loading={priority ? "eager" : "lazy"} decoding="async" /> : film?.poster && <img src={film.poster} data-photo="" alt="" style={{ objectPosition: film.focal }} decoding="async" />}
    {clip ? <Clip name={clip} playing={live && !paused} /> : live && !paused && <iframe data-ready={ready || undefined} src={`https://www.youtube-nocookie.com/embed/${id}?autoplay=1&mute=1&loop=1&playlist=${id}&controls=0&playsinline=1&rel=0&disablekb=1&iv_load_policy=3&fs=0`} title="" tabIndex={-1} allow="autoplay; encrypted-media" onLoad={() => window.setTimeout(() => setReady(true), 1800)} />}
  </span>;
}
