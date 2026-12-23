const isDev = process.env.NODE_ENV === 'development';
const apiUrl = process.env.NEXT_PUBLIC_API_URL || (isDev ? 'http://localhost:3001' : '');

const contentSecurityPolicy = [
  "default-src 'self'",
  // O Next.js escreve scripts na própria página; em desenvolvimento usa também eval
  `script-src 'self' 'unsafe-inline'${isDev ? " 'unsafe-eval'" : ''}`,
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob:",
  "font-src 'self' data:",
  // A sessão está guardada no browser: a página só pode falar com a nossa API
  `connect-src 'self'${apiUrl ? ` ${new URL(apiUrl).origin}` : ''}${isDev ? ' ws:' : ''}`,
  'frame-src https://www.google.com', // mapa dos contactos
  "form-action 'self'",
  "base-uri 'self'",
  "object-src 'none'",
  "frame-ancestors 'none'",
].join('; ');

const securityHeaders = [
  { key: 'Content-Security-Policy', value: contentSecurityPolicy },
  { key: 'X-Frame-Options', value: 'DENY' },
  { key: 'X-Content-Type-Options', value: 'nosniff' },
  { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
];

/** @type {import('next').NextConfig} */
const nextConfig = {
  // App Router is stable by default in Next 13+; no experimental flag needed
  reactStrictMode: true,
  poweredByHeader: false,
  // Esconde o botão "N" do Next.js durante o desenvolvimento
  devIndicators: false,
  headers: async () => [{ source: '/:path*', headers: securityHeaders }],
};

module.exports = nextConfig;
