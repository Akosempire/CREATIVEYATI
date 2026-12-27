import "./globals.css";
import "./dashboard-refresh.css";
import "./learning-store.css";
import "./checkout-flow.css";
import "./course-experience.css";
import "./communications.css";
import "./screen.css";
import { getSeoSettings } from "@/lib/data/settings";
import PwaInstall from "@/Components/PwaInstall";
import { COVERS } from "@/lib/content/share";
import SiteLoader from "@/Components/site/SiteLoader";
import ToastHost from "@/Components/ToastHost";
import CreatorSchema from "@/Components/CreatorSchema";
import { LOADER_GATE_SCRIPT } from "@/lib/motion/loader";
import { ENTER_GATE_CSS, ENTER_GATE_SCRIPT } from "@/lib/motion/enter";

export async function generateMetadata() {
  const seo = await getSeoSettings();
  let metadataBase;
  try { metadataBase = new URL(seo.canonicalUrl); } catch { metadataBase = new URL("https://aivideocreator.cv"); }
  // a small square profile photo makes a poor cover, so only a real one replaces ours
  const images = [seo.defaultOgImage && !seo.defaultOgImage.includes("/profile_images/") ? seo.defaultOgImage : COVERS.portfolio];
  return {
    metadataBase,
    appleWebApp: { capable: true, title: "AI Video Creator", statusBarStyle: "default" },
    // idayat's photo, cut from public/idayat-ibrahim.jpg
    icons: { icon: [{ url: "/favicon.ico", sizes: "16x16 32x32 48x48" }, { url: "/favicon-192.png", sizes: "192x192", type: "image/png" }], apple: { url: "/apple-touch-icon.png", sizes: "180x180" } },
    title: { default: seo.siteTitle, template: `%s | ${seo.siteTitle}` },
    description: seo.siteDescription,
    alternates: { canonical: seo.canonicalUrl },
    openGraph: { type: "website", url: seo.canonicalUrl, title: seo.siteTitle, description: seo.siteDescription, images },
    twitter: { card: "summary_large_image", title: seo.siteTitle, description: seo.siteDescription, images },
  };
}
export default function RootLayout({ children }) { return <html lang="en" data-theme="light" style={{ colorScheme: "light" }} suppressHydrationWarning><head><script dangerouslySetInnerHTML={{ __html: ENTER_GATE_SCRIPT }} /><style dangerouslySetInnerHTML={{ __html: ENTER_GATE_CSS }} /><script dangerouslySetInnerHTML={{ __html: LOADER_GATE_SCRIPT }} /><noscript><style>{".site-loader{display:none}"}</style></noscript></head><body><SiteLoader /><CreatorSchema />{children}<ToastHost /><PwaInstall /></body></html>; }

export const viewport = { themeColor: "#174c38" };
