import Link from "next/link";
import BookButton from "./home/BookButton";
import { SCREEN } from "@/lib/content/academy-screen";
import { HOME } from "@/lib/content/home";
import "./site/site-foot.css";

// one footer for every page: the name across the full width, then a single row.
// screen: academy pages, black with the academy's name. otherwise white with
// idayat's, and a call to book above it, since those readers may be clients.
export default function PublicFooter({ site, screen = false, signedIn = false, here = "" }) {
  const name = site?.creatorName || "Idayat Ibrahim";
  const links = screen
    ? [["/academy", "Academy"], ["/courses", "Courses"], ["/", "Idayat’s work"], ["/verify", "Verify a certificate"], signedIn ? ["/learn", "My learning"] : ["/login", "Log in"]]
    : [["/#work", "Work"], ["/services", "Services"], ["/about", "About"], ["/academy", "Academy"], ["/#contact", "Contact"]];
  return <footer className="public-footer site-foot" data-screen={screen || undefined}>
    {!screen && <div className="site-foot-call">
      <p>Got a product, a launch or a story to tell? <span>Let&apos;s make the video.</span></p>
      <BookButton href={site?.bookingUrl} />
    </div>}
    <p className="site-foot-name">{screen ? SCREEN.brand : name}</p>
    <div className="site-foot-row">
      <span>© {new Date().getFullYear()} {name}</span>
      <nav aria-label="Footer">{links.filter(([href]) => href !== here).map(([href, label]) => <Link href={href} key={href}>{label}</Link>)}</nav>
      <span>{screen ? SCREEN.tagline : `${HOME.badge.join(" ")}.`}</span>
    </div>
  </footer>;
}
