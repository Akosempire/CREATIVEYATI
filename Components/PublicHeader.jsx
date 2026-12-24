"use client";

import { MotionConfig } from "motion/react";
import TopBar from "./site/TopBar";
import SiteMotion from "./site/SiteMotion";
import ScreenNav from "./screen/ScreenNav";
import "./site/site-language.css";
import "./screen/screen-theme.css";

// every page outside the homepage gets the same quiet top bar as the panel:
// avatar + name, a 2-line menu. the style layer comes along with it.
// screen: academy pages, which wear the dark screening-room look instead.
export default function PublicHeader({ site = {}, signedIn = false, cta = null, screen = false }) {
  return <MotionConfig reducedMotion="user">
    {screen ? <><span className="sl-nav sl-screen" hidden /><ScreenNav signedIn={signedIn} cta={cta} /></> : <TopBar
      className="tb-page sl-nav"
      signedIn={signedIn}
      cta={cta}
      site={{ creatorName: site.creatorName, profileImage: site.profileImage || "/idayat-ibrahim.jpg", bookingUrl: site.bookingUrl }}
    />}
    <SiteMotion />
  </MotionConfig>;
}
