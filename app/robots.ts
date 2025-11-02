import { MetadataRoute } from 'next';

export default function robots(): MetadataRoute.Robots {
  // Obter URL base da aplicação
  const baseUrl =
    process.env.NEXT_PUBLIC_SITE_URL ||
    (process.env.VERCEL_URL
      ? `https://${process.env.VERCEL_URL}`
      : 'https://renovar-dashboard.vercel.app'); // Fallback padrão

  return {
    rules: [
      {
        userAgent: '*',
        allow: '/',
        disallow: [
          '/api/',
          '/admin/',
          '/_next/',
          '/static/',
          '/monitoring/',
        ],
      },
    ],
    sitemap: `${baseUrl}/sitemap.xml`,
  };
}

