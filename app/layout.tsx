// Server Component. Header, Subheader and Footer render on the server when
// DS_ENTRY=ssr.
import "@bcgov/bc-sans/css/BC_Sans.css";
import "@ds-styles";
import "./lab.css";

import Link from "next/link";
import { Footer, Header, Subheader } from "@ds";

export const metadata = { title: "BCDS SSR lab" };

const routes = [
  ["/", "Overview"],
  ["/server", "Server only"],
  ["/forms", "Forms"],
  ["/overlays", "Overlays"],
  ["/feedback", "Feedback"],
  ["/content", "Content"],
  ["/streaming", "Streaming"],
] as const;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  const entry = process.env.NEXT_PUBLIC_DS_ENTRY;
  return (
    <html lang="en">
      <body data-ds-entry={entry}>
        <Header
          title="BCDS SSR lab"
          logoLinkElement={<Link href="/" title="Home" />}
          skipLinks={[
            <a key="main" href="#main-content">
              Skip to main content
            </a>,
          ]}
        >
          <span className="lab-entry" data-testid="entry">
            entry: <strong>{entry}</strong>
          </span>
        </Header>
        <Subheader ariaLabel="Lab pages">
          {routes.map(([href, label]) => (
            <Link key={href} href={href}>
              {label}
            </Link>
          ))}
        </Subheader>
        <main id="main-content" className="lab-main">
          {children}
        </main>
        <Footer />
      </body>
    </html>
  );
}
