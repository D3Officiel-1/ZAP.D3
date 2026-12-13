
import { MetadataRoute } from 'next'

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'D3 OBJECTIF ELITE',
    short_name: 'D3 ELITE',
    description: "Application d'épargne intelligente et de gestion d'objectifs financiers.",
    start_url: '/',
    display: 'standalone',
    background_color: '#070809',
    theme_color: '#070809',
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
