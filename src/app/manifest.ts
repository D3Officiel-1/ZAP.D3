import { MetadataRoute } from 'next'

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'D3 MATH LAB',
    short_name: 'D3 MATH',
    description: "Calculatrice scientifique et analyse de fonctions intelligente.",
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
