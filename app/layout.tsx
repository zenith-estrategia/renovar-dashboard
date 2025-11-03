import type React from "react";
import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { NavTabs } from "@/components/nav-tabs";
import { Heart } from "lucide-react";
import { LogoutButton } from "@/components/logout-button";
import { createClient } from "@/lib/supabase/server";
import Image from "next/image";
import { Toaster } from "@/components/ui/sonner";
import { Providers } from "@/components/providers";
import { Analytics } from "@vercel/analytics/next";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Oficina de Costura Renovar - Dashboard",
  description: "Sistema de gerenciamento para Oficina de Costura Renovar",
  icons: {
    icon: [
      { url: "/favicon-16x16.png", sizes: "16x16", type: "image/png" },
      { url: "/favicon-32x32.png", sizes: "32x32", type: "image/png" },
      { url: "/favicon.ico", sizes: "any" },
    ],
    apple: [
      { url: "/apple-touch-icon.png", sizes: "180x180", type: "image/png" },
    ],
    other: [
      {
        rel: "manifest",
        url: "/site.webmanifest",
      },
    ],
  },
  manifest: "/site.webmanifest",
};

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  return (
    <html lang="pt-BR" suppressHydrationWarning>
      <body className={inter.className}>
        <div className="min-h-screen bg-background flex flex-col">
          {user && (
            <>
              <header className="border-b bg-card">
                <div className="container mx-auto px-4 py-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="flex h-10 w-10 items-center justify-center">
                        <Image
                          src="/logo-renovar.png"
                          alt="Logo Oficina Renovar"
                          width={40}
                          height={40}
                          className="object-contain"
                        />
                      </div>
                      <div>
                        <h1 className="text-xl font-bold">Oficina Renovar</h1>
                        <p className="text-xs text-muted-foreground">
                          Gestão de clientes e serviços
                        </p>
                      </div>
                    </div>
                    <LogoutButton />
                  </div>
                </div>
              </header>

              <NavTabs />
            </>
          )}

          <main
            className={`container mx-auto px-4 py-6 max-w-4xl flex-1 ${
              !user ? "flex items-center justify-center" : ""
            }`}
          >
            <Providers>{children}</Providers>
            <Analytics />
          </main>

          {user && (
            <footer className="border-t bg-card mt-auto">
              <div className="container mx-auto px-4 py-4">
                <p className="text-center text-sm text-muted-foreground flex items-center justify-center gap-1.5">
                  Feito com{" "}
                  <Heart className="h-4 w-4 fill-red-500 text-red-500" /> por{" "}
                  <a
                    href="https://www.zenithestrategia.com.br"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-medium text-foreground hover:text-primary transition-colors"
                  >
                    Zenith Estratégia
                  </a>
                </p>
              </div>
            </footer>
          )}
        </div>
        <Toaster />
      </body>
    </html>
  );
}
