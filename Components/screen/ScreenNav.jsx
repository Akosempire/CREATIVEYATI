"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import PressButton from "./PressButton";
import { MENU } from "@/Components/site/TopBar";
import { SCREEN } from "@/lib/content/academy-screen";
import css from "./nav.module.css";

// fixed, clear bar for the academy: hides on the way down, returns on the way
// up and at the end of the page. the menu is a full black screen.
export default function ScreenNav({ cta = null, signedIn = false, links = [], socials = [] }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [away, setAway] = useState(false);
  const button = useRef(null);
  const panel = useRef(null);

  useEffect(() => {
    let last = window.scrollY;
    const move = () => {
      const y = window.scrollY, end = y + window.innerHeight > document.documentElement.scrollHeight - 80;
      if (Math.abs(y - last) < 6 && !end) return;
      setAway(y > 120 && y > last && !end);
      last = y;
    };
    window.addEventListener("scroll", move, { passive: true });
    return () => window.removeEventListener("scroll", move);
  }, []);

  useEffect(() => {
    document.documentElement.classList.toggle("tb-locked", open);
    if (!open) return undefined;
    const opener = button.current;
    panel.current?.querySelector("button")?.focus();
    const key = (event) => {
      if (event.key === "Escape") setOpen(false);
      if (event.key !== "Tab") return;
      const stops = [...panel.current.querySelectorAll("a[href], button")];
      if (event.shiftKey && document.activeElement === stops[0]) { event.preventDefault(); stops.at(-1).focus(); }
      else if (!event.shiftKey && document.activeElement === stops.at(-1)) { event.preventDefault(); stops[0].focus(); }
    };
    window.addEventListener("keydown", key);
    return () => { window.removeEventListener("keydown", key); document.documentElement.classList.remove("tb-locked"); opener?.focus(); };
  }, [open]);

  const close = () => setOpen(false);
  const pages = [...MENU, ["/verify", "Verify a certificate"], ["/learn", "My learning"]];
  const course = links.length ? links : [["/academy#curriculum", "What’s inside"], ["/academy#pricing", "Pricing"], ["/academy#questions", "Questions"]];

  return <>
    <header className={css.bar} data-away={(away && !open) || undefined}>
      <Link href="/academy" className={css.mark} ><img src="/idayat-ibrahim.jpg" alt="" width={34} height={34} />{SCREEN.brand}</Link>
      <div>
        <PressButton ref={button} tone="dark" size="small" aria-expanded={open} onClick={() => setOpen(true)}>Menu</PressButton>
        {cta && <PressButton href={cta.href} size="small">{cta.label}</PressButton>}
      </div>
    </header>
    {open && createPortal(<div className={css.menu} ref={panel} role="dialog" aria-modal="true" aria-label="Menu" data-lenis-prevent>
      <div className={css.menuBar}><span className={css.mark} aria-hidden="true"><img src="/idayat-ibrahim.jpg" alt="" width={34} height={34} />{SCREEN.brand}</span><PressButton tone="white" size="small" onClick={close}>Close</PressButton></div>
      <div className={css.menuBody}>
        <nav aria-label="Pages"><h2>Pages</h2>
          <ul className={css.small}>{pages.map(([href, label]) => <li key={href}><Link href={href} onClick={close} aria-current={pathname === href ? "page" : undefined}>{label}</Link></li>)}</ul>
          {socials.length > 0 && <><h2>Socials</h2><ul className={css.small}>{socials.map((item) => <li key={item.url}><a href={item.url} target="_blank" rel="noreferrer">{item.label}</a></li>)}</ul></>}
        </nav>
        <nav aria-label="Course"><h2>Course</h2>
          <ul className={css.large}>{course.map(([href, label]) => <li key={label}><Link href={href} onClick={close}>{label}</Link></li>)}</ul>
          <PressButton href={signedIn ? "/learn" : "/login"} onClick={close} className={css.login}>{signedIn ? "My learning" : "Log in"}</PressButton>
        </nav>
      </div>
      <p className={css.menuFoot}><span>© {new Date().getFullYear()} {SCREEN.brand}</span><span>{SCREEN.tagline}</span></p>
    </div>, document.body)}
  </>;
}
