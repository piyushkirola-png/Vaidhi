import "./globals.css";
import { Providers } from "@/context/Providers";
import { StoreHeader } from "@/components/layout/StoreHeader";
import { StoreFooter } from "@/components/layout/StoreFooter";

export const metadata = {
  title: {
    default:
      "VAIDHI ENTERPRISES Makhana Co. — Pure. Light. Luxuriously Indian.",
    template: "%s | VAIDHI ENTERPRISES Makhana Co.",
  },
  description:
    "Premium roasted makhana sourced from the lotus ponds of VAIDHI ENTERPRISES. Natural, protein-rich fox nut snacks crafted in small batches.",
  keywords: [
    "makhana",
    "fox nuts",
    "lotus seeds",
    "healthy Indian snacks",
    "roasted makhana",
  ],
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body className="antialiased">
        <Providers>
          <div className="flex min-h-screen flex-col">
            <StoreHeader />
            <main className="flex-1">{children}</main>
            <StoreFooter />
          </div>
        </Providers>
      </body>
    </html>
  );
}
