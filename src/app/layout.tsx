import type { Metadata } from "next";
import { Inter, Sora } from "next/font/google";
import { ThemeProvider } from "@/components/theme-provider";
import { AuthProvider } from "@/contextos/AuthContext";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { ApreAssistant } from "@/components/ApreAssistant";
import { RouteGuard } from "@/components/RouteGuard";
import "./globals.css";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
});

const sora = Sora({
  variable: "--font-sora",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  metadataBase: new URL('https://empregaprendiz.com.br'),
  title: "Conectando Jovens ao futuro",
  description: "Crie seu currículo digital gratuito, destaque suas habilidades e seja encontrado por empresas de forma simples, moderna e segura.",
  openGraph: {
    title: "Conectando Jovens ao futuro",
    description: "Crie seu currículo digital gratuito, destaque suas habilidades e seja encontrado por empresas de forma simples, moderna e segura.",
    url: "https://empregaprendiz.com.br",
    siteName: "Emprega Aprendiz",
    images: [
      {
        url: "https://empregaprendiz.com.br/banner.png",
        width: 1200,
        height: 630,
        alt: "Emprega Aprendiz - Conectando jovens ao futuro",
      },
    ],
    locale: "pt_BR",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Conectando Jovens ao futuro",
    description: "Crie seu currículo digital gratuito, destaque suas habilidades e seja encontrado por empresas de forma simples, moderna e segura.",
    images: ["https://empregaprendiz.com.br/banner.png"],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="pt-BR" prefix="og: https://ogp.me/ns#" suppressHydrationWarning>
      <body className={`${inter.variable} ${sora.variable} font-sans antialiased text-[var(--foreground)] bg-[var(--background)] min-h-screen flex flex-col`}>
        <ThemeProvider
          attribute="class"
          defaultTheme="system"
          enableSystem
          disableTransitionOnChange
        >
          <AuthProvider>
            <Navbar />
            <RouteGuard>
              <main className="flex-1 w-full pt-4">
                {children}
              </main>
            </RouteGuard>
            <Footer />
            <ApreAssistant />
          </AuthProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
