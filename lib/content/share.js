// what a shared link shows on x, whatsapp, facebook and linkedin. next replaces
// (not merges) openGraph and twitter per page, so a page sets both through here.
// covers are 1200x630 in public/share. x and whatsapp keep a cover for days, so
// raise the v number after changing a file.
export const COVERS = {
  portfolio: { url: "/share/portfolio.jpg?v=1", width: 1200, height: 630, alt: "Idayat Ibrahim beside stills from her films. I make AI video ads for brands." },
  academy: { url: "/share/academy.jpg?v=1", width: 1200, height: 630, alt: "Idayat Ibrahim beside stills from her films. Are you ready to make your first AI film?" },
};

export function shareCard({ title, description, url, image = COVERS.portfolio }) {
  return {
    openGraph: { type: "website", siteName: "Idayat Ibrahim", title, description, url, images: [image] },
    twitter: { card: "summary_large_image", title, description, images: [image] },
  };
}
