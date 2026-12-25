import "./globals.css";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { SiteChrome } from "@/components/layout/SiteChrome";

export const metadata = {
  title: {
    default: "Lambo Code Academy",
    template: "%s · Lambo Code Academy",
  },
  description:
    "Lambo Code Academy — practical digital education for the next generation.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body className="min-h-dvh flex flex-col bg-surface text-ink">
        <SiteChrome
          header={<Header />}
          footer={<Footer />}
        >
          {children}
        </SiteChrome>
      </body>
    </html>
  );
}
