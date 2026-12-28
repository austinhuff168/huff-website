import type { Metadata } from "next";
import "./globals.css";
import { Saira_Semi_Condensed } from "next/font/google";

const saira = Saira_Semi_Condensed({
  subsets: ["latin"],
  weight: ["100", "300", "500"],
  variable: "--font-saira",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Huff Construction",
  description:
    "Construction, design, development planning, concrete, and steel throughout the Upper Midwest.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
 <body className={`${saira.variable} font-sans`}>
  {children}
</body>
</html>
  );
}