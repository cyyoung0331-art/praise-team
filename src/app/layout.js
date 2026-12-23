import './globals.css'

export const metadata = {
  title: '찬양팀',
  description: '찬양팀 관리 앱',
  manifest: '/manifest.json',
}

export default function RootLayout({ children }) {
  return (
    <html lang="ko">
      <head>
        <link rel="manifest" href="/manifest.json" />
        <link rel="icon" href="/icon.png" />
        <meta name="theme-color" content="#3b82f6" />
      </head>
      <body>{children}</body>
    </html>
  )
}
