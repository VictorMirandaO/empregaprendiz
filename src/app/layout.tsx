import type { Metadata } from "next";
import { Inter, Sora } from "next/font/google";
import { ThemeProvider } from "@/components/theme-provider";
import { AuthProvider } from "@/contextos/AuthContext";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { ApreAssistant } from "@/components/ApreAssistant";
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
  title: "EmpregAprendiz | Vitrine de Talentos e Currículo Profissional",
  description: "A maior vitrine de talentos para Jovens Aprendizes. Crie seu currículo profissional gratuito e seja encontrado pelas melhores empresas do Brasil.",
  openGraph: {
    title: "EmpregAprendiz | Vitrine de Talentos",
    description: "A maior vitrine de talentos para Jovens Aprendizes. Crie seu currículo profissional gratuito e seja encontrado pelas melhores empresas.",
    url: "https://empregaprendiz.com.br",
    siteName: "EmpregAprendiz",
    images: [
      {
        url: "/logos/log_white-bg.png",
        width: 800,
        height: 800,
        alt: "EmpregAprendiz Logo",
      },
    ],
    locale: "pt_BR",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "EmpregAprendiz | Vitrine de Talentos",
    description: "A maior vitrine de talentos para Jovens Aprendizes.",
    images: ["/logos/log_white-bg.png"],
  },
  icons: {
    icon: "/logos/log_white-bg.png",
    apple: "/logos/log_white-bg.png",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="pt-BR" suppressHydrationWarning>
      <body className={`${inter.variable} ${sora.variable} font-sans antialiased text-[var(--foreground)] bg-[var(--background)] min-h-screen flex flex-col`}>
        <ThemeProvider
          attribute="class"
          defaultTheme="system"
          enableSystem
          disableTransitionOnChange
        >
          <AuthProvider>
            <Navbar />
            <main className="flex-1 w-full pt-4">
              {children}
            </main>
            <Footer />
            <ApreAssistant />
          </AuthProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
