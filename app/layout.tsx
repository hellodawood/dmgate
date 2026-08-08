export const metadata = { title: 'keyword-dm', description: 'comment a keyword, get a DM' }

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body style={{ margin: 0 }}>{children}</body>
    </html>
  )
}
