import {staticPageMetadata} from '../../lib/gallery/seo-server';
import Shell from '../gallery-components/shell';
import { Intro } from '../gallery-components/views';

export const metadata=staticPageMetadata('/privacy');

export default function Page() {
  return (
    <Shell>
      <Intro label="YOUR INFORMATION" title="Privacy, considered." />

      <section className="sg-light">
        <div className="sg-prose">
          <p>
            Last updated: 28 December 2026
          </p>

          <p>
            This notice explains how Studio Seraai handles information when you
            contact the gallery through its website or WhatsApp.
          </p>

          <h2>Optional website analytics</h2>
          <p>
            With your permission, we use Google Analytics 4 to understand how visitors
            discover and use our public gallery website. It measures page views,
            artwork and exhibition interest, enquiry link clicks and successful
            inquiry submissions. Google may use analytics cookies and device or
            browser information to provide aggregated measurement and reporting.
            We do not send inquiry details, names, email addresses, telephone numbers,
            message content, or search text to analytics, and advertising personalization
            is disabled for this website's tag.
          </p>
          <p>
            With your permission, we also use Metricool's cookieless website visitor tracker on selected public gallery pages. It measures page visits and country using the visitor's IP address during the connection. Metricool states it does not retain the IP address or store visitor cookies. We do not activate this tracker on search, contact, private workspace or query-string pages. Learn more about{' '}
            <a href="https://help.metricool.com/use-of-cookies-in-metricool-v5dg7" target="_blank" rel="noopener noreferrer">Metricool's visitor measurement</a>.
          </p>
          <p>
            Analytics is optional. You can decline or change your choice at any time
            using Analytics preferences in the website footer. Declining analytics
            does not affect browsing or submitting enquiries. Learn more about{' '}
            <a href="https://policies.google.com/technologies/partner-sites" target="_blank" rel="noopener noreferrer">how Google uses information from partner sites</a>.
          </p>

          <h2>Gallery inquiries</h2>
          <p>
            When you submit an inquiry through the website, Studio Seraai stores
            the information you provide, which may include your name, email
            address, phone number, message, preferred date, and artwork interest.
            We use it to respond to and manage your request. A viewing request
            does not create a confirmed appointment.
          </p>

          <h2>WhatsApp messages</h2>
          <p>
            If you contact Studio Seraai through WhatsApp, the WhatsApp
            concierge may process your phone number, message text or interactive
            reply, WhatsApp message reference, and records needed to prepare and
            track a response or hand the conversation to gallery staff. We use
            this information to answer gallery questions, provide relevant
            artwork or visit information, and manage follow-up.
          </p>
          <p>
            WhatsApp messages are transmitted through Meta’s WhatsApp service.
            Message and request records for the concierge are stored in
            Studio Seraai’s Supabase database. Vercel hosts the website and
            automation service. These providers process information as needed
            to provide their services.
          </p>

          <h2>Access and security</h2>
          <p>
            Inquiry and WhatsApp records are restricted to authorized gallery
            staff and the server systems needed to operate the service. The
            website and automation use hosting and database providers to receive
            and manage requests. We do not make these records publicly
            accessible.
          </p>

          <h2>Retention</h2>
          <p>
            WhatsApp messages that come in and replies that are successfully
            sent are automatically removed after 180 days. Resolved customer
            requests are removed after 365 days. Requests that are still open,
            message delivery cases that need review, and opt-out records may be
            retained for operational follow-up or to respect your communication
            choices.
          </p>
          <p>
            To help prevent spam on the website, a hashed network identifier is
            used to limit inquiry submissions. This temporary rate-limit record
            expires after one hour and is not included in the inquiry record.
          </p>

          <h2>Your choices</h2>
          <p>
            You can request correction or removal of an inquiry or WhatsApp
            record through the{' '}
            <a href="/contact">Studio Seraai Contact page</a>. Include the email
            address or WhatsApp number associated with your original message so
            the gallery can locate and verify the request.
          </p>
          <p>
            To stop automated WhatsApp replies, send STOP, UNSUBSCRIBE, or
            OPT OUT. Send START if you later want to opt back in.
          </p>

          <h2 id="data-deletion">Requesting data deletion</h2>
          <p>
            To request deletion of information associated with a website inquiry
            or WhatsApp conversation, use the{' '}
            <a href="/contact">Contact page</a> and state that you are
            requesting data deletion. Include the email address or WhatsApp
            number used in the conversation. Studio Seraai may ask for
            information needed to verify the request. Records needed to complete
            an open request, investigate a delivery issue, or honor an opt-out
            may be retained while they are still needed for those purposes.
          </p>

          <h2>Changes to this notice</h2>
          <p>
            Studio Seraai may update this notice when its services or
            information practices change. The latest version will be available
            on this page.
          </p>
        </div>
      </section>
    </Shell>
  );
}
