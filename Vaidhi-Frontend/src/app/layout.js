import "./globals.css";
import { Providers } from "@/context/Providers";
import { StoreHeader } from "@/components/layout/StoreHeader";
import { StoreFooter } from "@/components/layout/StoreFooter";

export const metadata = {
  title: {
    default: "VAIDHI — All Products, One Destination",
    template: "%s | VAIDHI",
  },
  description:
    "Premium roasted makhana sourced from the lotus ponds of Mithilanchal, Bihar. Natural, protein-rich fox nut snacks crafted in small batches.",
  keywords: [
    "makhana",
    "fox nuts",
    "lotus seeds",
    "healthy Indian snacks",
    "roasted makhana",
    "vaidhi",
  ],
};

export const viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
  viewportFit: "cover",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body className="antialiased">
        <Providers>
          <div className="flex min-h-screen flex-col overflow-x-hidden">
            <StoreHeader />
            <main className="flex-1">{children}</main>
            <StoreFooter />
          </div>
        </Providers>
      </body>
    </html>
  );
}
