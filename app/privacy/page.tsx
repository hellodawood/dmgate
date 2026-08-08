import { Shell, H2, OPERATOR_CONTACT } from '../_legal/Shell'

export const metadata = { title: 'Privacy Policy — keyword-dm' }

export default function Privacy() {
  return (
    <Shell title="Privacy Policy" updated="8 August 2026">
      <p>
        keyword-dm is a self-hosted tool that sends an automatic Instagram reply when someone
        comments a chosen keyword on the operator&apos;s own post. Each operator runs their own
        private copy connected to their own Instagram account. There is no shared service and no
        central provider.
      </p>

      <H2>Who this covers</H2>
      <p>
        &quot;Operator&quot; means the person running this installation and the owner of the connected
        Instagram account. &quot;You&quot; means someone who comments on that operator&apos;s content.
      </p>

      <H2>What is collected</H2>
      <p>When you comment on a post belonging to the operator&apos;s account, this software may store:</p>
      <ul>
        <li>the comment&apos;s Instagram ID</li>
        <li>the text of the comment</li>
        <li>the commenting account&apos;s username</li>
        <li>the time the comment was posted</li>
        <li>which post it was left on</li>
        <li>whether an automatic reply was sent, and whether it succeeded</li>
      </ul>
      <p>
        This is information you already published publicly on Instagram. Nothing hidden or private
        is accessed. No passwords, email addresses, phone numbers, payment details or direct message
        history are collected.
      </p>

      <H2>What it is used for</H2>
      <p>
        Solely to decide whether a comment matches a keyword the operator configured, and if so to
        send one reply containing whatever the operator chose to share. Records are also kept so the
        same comment is never answered twice.
      </p>

      <H2>What it is not used for</H2>
      <ul>
        <li>It is not sold, rented or shared with third parties.</li>
        <li>It is not used for advertising or ad targeting.</li>
        <li>It is not used to build profiles or track you across sites.</li>
        <li>It is not combined with data from any other source.</li>
      </ul>

      <H2>Where it is stored</H2>
      <p>
        In a database controlled solely by the operator. This software is self-hosted: the authors of
        the code never receive, see or store any data from any installation.
      </p>

      <H2>How long it is kept</H2>
      <p>
        Until the operator deletes it. Instagram only permits a reply within 7 days of a comment, so
        records older than that serve no functional purpose and can be removed at any time. See{' '}
        <a href="/data-deletion">data deletion</a>.
      </p>

      <H2>Automated messages</H2>
      <p>
        Replies sent by this software are automated, not typed by a person, and are labelled as such.
        They are sent only in response to a comment you chose to leave. If you do not comment a
        keyword, you will not be messaged.
      </p>

      <H2>Instagram and Meta</H2>
      <p>
        This tool uses Meta&apos;s official Instagram Graph API with permissions granted by the
        operator for their own account. Your use of Instagram is governed by Instagram&apos;s and
        Meta&apos;s own privacy policies, which this document does not replace.
      </p>

      <H2>Children</H2>
      <p>
        This tool is not directed at children and does not knowingly collect information from them.
      </p>

      <H2>Contact</H2>
      <p>For anything about this installation, contact {OPERATOR_CONTACT}.</p>
    </Shell>
  )
}
