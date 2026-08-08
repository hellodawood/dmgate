import { Shell, H2, OPERATOR_CONTACT } from '../_legal/Shell'

export const metadata = { title: 'Terms of Service — keyword-dm' }

export default function Terms() {
  return (
    <Shell title="Terms of Service" updated="8 August 2026">
      <p>
        keyword-dm is open-source software that an operator runs themselves to send an automatic
        Instagram reply when someone comments a chosen keyword on their own post. These terms cover
        both running the software and receiving a message from it.
      </p>

      <H2>If you are running this software</H2>
      <ul>
        <li>
          You may only connect Instagram accounts you own or are authorised to manage. Connecting
          someone else&apos;s account is prohibited.
        </li>
        <li>
          You are responsible for the content of every automated reply you configure, and for it
          complying with Instagram&apos;s and Meta&apos;s platform policies.
        </li>
        <li>
          You must not remove the automated-message disclosure. Meta requires that recipients know
          they are receiving an automated reply.
        </li>
        <li>
          You must not use this to send unsolicited messages, scams, malware, or anything you would
          not be willing to send by hand.
        </li>
        <li>
          You must respect the platform&apos;s rate limits. The software ships with a conservative
          default well below Meta&apos;s published cap; raising it is at your own risk.
        </li>
        <li>
          You are the data controller for anything your installation stores. See the{' '}
          <a href="/privacy">privacy policy</a>.
        </li>
      </ul>

      <H2>If you received a message from this software</H2>
      <p>
        You were sent one automated reply because you commented a keyword on a post belonging to the
        operator&apos;s account. You can stop this at any time by not commenting the keyword, by
        deleting your comment, or by blocking or restricting the account on Instagram. You may also
        ask the operator to delete your data — see <a href="/data-deletion">data deletion</a>.
      </p>

      <H2>No warranty</H2>
      <p>
        This software is provided &quot;as is&quot;, without warranty of any kind, express or
        implied. It depends on Meta&apos;s platform, which can change or withdraw access at any time
        and without notice. It may stop working, fail to deliver a message, or deliver one late.
      </p>

      <H2>Limitation of liability</H2>
      <p>
        To the maximum extent permitted by law, the authors of this software are not liable for any
        damages arising from its use, including lost access to an Instagram account, suspension of a
        Meta app, missed or misdirected messages, or lost business.
      </p>

      <H2>Platform terms take precedence</H2>
      <p>
        Nothing here overrides Instagram&apos;s Terms of Use, Meta&apos;s Platform Terms, or the
        Developer Policies. Where they conflict with anything on this page, they win.
      </p>

      <H2>Licence</H2>
      <p>
        The source code is released under the MIT licence. You may run, modify and redistribute it
        under those terms.
      </p>

      <H2>Contact</H2>
      <p>For anything about this installation, contact {OPERATOR_CONTACT}.</p>
    </Shell>
  )
}
