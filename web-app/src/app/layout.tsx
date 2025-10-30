import './globals.css'

export const metadata = {
  title: 'FeedbackFlow - Create Beautiful Surveys',
  description: 'Create, distribute, and analyze surveys with beautiful templates',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  )
}
