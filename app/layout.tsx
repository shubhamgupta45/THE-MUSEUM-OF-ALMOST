import { Provider } from "./saves";
import { worlds } from "../lib/catalog";
import "@fontsource/dm-sans/400.css";
import "@fontsource/dm-sans/600.css";
import "@fontsource/instrument-serif/400.css";
import "./style.css";
import { Bookmark } from "lucide-react";
import Link from "next/link";
export const metadata = {
  title: "The Museum of Almost · Fictional worlds",
  description:
    "Explore three fictional histories through AI-assisted stories and illustrations.",
};
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <header>
          <Link href="/" className="brand">
            <svg
              width="43"
              height="43"
              viewBox="0 0 44 44"
              fill="none"
              stroke="currentColor"
              aria-hidden
            >
              <circle cx="22" cy="22" r="16" />
              <ellipse
                cx="22"
                cy="22"
                rx="23"
                ry="7"
                transform="rotate(-40 22 22)"
              />
              <path
                fill="currentColor"
                d="M22 13Q23 21 29 22Q23 23 22 31Q21 23 15 22Q21 21 22 13"
              />
            </svg>
            The Museum of Almost
          </Link>
          <nav>
            <Link className="homeLink" href="/">
              Home
            </Link>
            <Link href="/#exhibitions">Exhibitions</Link>
            <Link href="/create">Create</Link>
            <Link href="/saved">
              <Bookmark size={17} /> Saved
            </Link>
          </nav>
        </header>
        <Provider valid={worlds.map((w) => w.id)}>
          <main>{children}</main>
        </Provider>
        <footer>
          The Museum of Almost · Fictional histories & AI illustrations
        </footer>
      </body>
    </html>
  );
}
