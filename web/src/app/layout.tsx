import type { Metadata } from 'next';
import { getStoreSettings } from '@/lib/repositories';
import './globals.css';

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getStoreSettings();
  return {
    title: `${settings.brandName} | Cardápio Online na ${settings.neighborhood}, ${settings.city}`,
    description: `Monte sua pizza com tamanhos, meio a meio, bordas e envie seu pedido direto na ${settings.neighborhood}, ${settings.city}.`,
  };
}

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
