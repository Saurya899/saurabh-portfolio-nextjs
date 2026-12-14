import type { MetadataRoute } from 'next';

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'Saurabh Kumar | Full Stack Developer Portfolio',
    short_name: 'DevSaurabh',
    description:
      'Portfolio of Saurabh Kumar, PHP, Laravel & Next.js Full Stack Developer.',
    start_url: '/',
    display: 'standalone',
    background_color: '#ffffff',
    theme_color: '#ff3b30',
    icons: [
      {
        src: '/images/logo.png',
        sizes: '192x192',
        type: 'image/png',
      },
    ],
  };
}
