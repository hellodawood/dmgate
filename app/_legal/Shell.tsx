import type { ReactNode } from 'react'

/**
 * Shared chrome for the three legal pages Meta requires before an app can be
 * published: privacy policy, terms of service, and data deletion.
 *
 * These are routes rather than static files on purpose — deploying the app is
 * then the same action as satisfying Meta's publish prerequisites, and the URLs
 * can never drift out of sync with where the app actually lives. Meta re-crawls
 * them, so a page that 404s later can get the app flagged.
 */
export const OPERATOR_CONTACT = process.env.NEXT_PUBLIC_OPERATOR_EMAIL || 'the operator of this installation'

export function Shell({ title, updated, children }: { title: string; updated: string; children: ReactNode }) {
  return (
    <main
      style={{
        font: '16px/1.65 ui-sans-serif, -apple-system, system-ui, sans-serif',
        maxWidth: '42rem',
        margin: '0 auto',
        padding: '3rem 1.25rem 6rem',
      }}
    >
      <h1 style={{ fontSize: '1.6rem', marginBottom: '.25rem' }}>{title}</h1>
      <p style={{ color: '#777', marginTop: 0 }}>keyword-dm — last updated {updated}</p>
      {children}
      <hr style={{ margin: '3rem 0 1rem', border: 0, borderTop: '1px solid #e5e5e5' }} />
      <p style={{ fontSize: '.85rem', color: '#888' }}>
        <a href="/privacy">Privacy</a> · <a href="/terms">Terms</a> · <a href="/data-deletion">Data deletion</a>
      </p>
    </main>
  )
}

export function H2({ children }: { children: ReactNode }) {
  return <h2 style={{ fontSize: '1.05rem', marginTop: '2.25rem' }}>{children}</h2>
}
