import { MetadataRoute } from 'next'

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'D3 OBJECTIF',
    short_name: 'D3',
    description: "Suivi personnel d'épargne intelligent.",
    start_url: '/',
    display: 'standalone',
    background_color: '#ffffff',
    theme_color: '#FF9500',
    icons: [
      {
        src: '/logo.svg',
        sizes: 'any',
        type: 'image/svg+xml',
        purpose: 'maskable',
      },
      {
        src: '/logo.svg',
        sizes: '192x192',
        type: 'image/svg+xml',
      },
      {
        src: '/logo.svg',
        sizes: '512x512',
        type: 'image/svg+xml',
      },
    ],
  }
}
