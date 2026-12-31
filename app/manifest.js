export default function manifest() {
  return {
    name: 'Drexx Invoice',
    short_name: 'Invoice',
    description: 'Create, send and track invoices in one place.',
    start_url: '/dashboard',
    scope: '/',
    display: 'standalone',
    background_color: '#e9f6ee',
    theme_color: '#e9f6ee',
    icons: [
      { src: '/icon-192.png', sizes: '192x192', type: 'image/png' },
      { src: '/icon-512.png', sizes: '512x512', type: 'image/png' },
      { src: '/icon-maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
    ],
  };
}
