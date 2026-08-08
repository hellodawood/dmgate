import { Shell, H2, OPERATOR_CONTACT } from '../_legal/Shell'

export const metadata = { title: 'Data Deletion — keyword-dm' }

export default function DataDeletion() {
  return (
    <Shell title="Data Deletion" updated="8 August 2026">
      <p>
        Meta requires every published app to explain how someone can have their data deleted. This
        page is that explanation.
      </p>

      <H2>What is held about you</H2>
      <p>
        If you commented on a post belonging to this operator&apos;s Instagram account, this
        installation may hold the comment&apos;s ID, its text, your username, the time it was posted,
        which post it was on, and whether an automated reply was sent. Nothing else. Full detail is
        in the <a href="/privacy">privacy policy</a>.
      </p>

      <H2>How to have it deleted</H2>
      <p>
        Contact {OPERATOR_CONTACT} and ask for your data to be deleted. Include the Instagram
        username you commented from so the right records can be found.
      </p>
      <p>
        Requests are actioned within 30 days. Once deleted, records are gone permanently — there is
        no archive and no backup copy retained for this purpose.
      </p>

      <H2>Deleting it yourself</H2>
      <p>
        Deleting your comment on Instagram removes the source of the data. You can also block or
        restrict the account, which prevents any further replies.
      </p>

      <H2>Removing the app&apos;s access entirely</H2>
      <p>
        If you are the operator and want to revoke this app&apos;s access to your own Instagram
        account, go to Instagram → Settings → Apps and websites, or visit{' '}
        <a href="https://www.instagram.com/accounts/manage_access/" rel="noreferrer">
          instagram.com/accounts/manage_access
        </a>
        , and remove the app. Access stops immediately.
      </p>
      <p>
        To destroy the stored data as well, delete the database used by the installation. Because
        this software is self-hosted, that database is under the operator&apos;s sole control — the
        authors of the code hold no copy of it and cannot delete anything on your behalf.
      </p>

      <H2>Automatic expiry</H2>
      <p>
        Instagram only permits a reply within 7 days of a comment, so records older than that serve
        no functional purpose. Operators are encouraged to delete them on a schedule.
      </p>

      <H2>Contact</H2>
      <p>Deletion requests: {OPERATOR_CONTACT}.</p>
    </Shell>
  )
}
