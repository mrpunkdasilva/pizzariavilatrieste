import type { Metadata } from 'next';
import { SITE_CONFIG } from '@/lib/seed-data';
import './globals.css';

export const metadata: Metadata = {
  title: `${SITE_CONFIG.brandName} | Cardápio Online na Vila Nova Trieste, Jarinu - SP`,
  description: `Monte sua pizza com tamanhos, meio a meio, bordas e envie seu pedido direto na ${SITE_CONFIG.neighborhood}, ${SITE_CONFIG.city} - ${SITE_CONFIG.state}.`,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,600;9..144,700&family=Plus+Jakarta+Sans:wght@400;500;600;700&display=swap"
          rel="stylesheet"
        />
        <link
          rel="preload"
          as="image"
          href="/images/hero-pizza.webp"
          fetchPriority="high"
          type="image/webp"
        />
      </head>
      <body>
        <a className="skip-link" href="#main-content">
          Ir para o conteúdo principal
        </a>
        {children}
      </body>
    </html>
  );
}
