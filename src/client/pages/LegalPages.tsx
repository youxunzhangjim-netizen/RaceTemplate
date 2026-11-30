function DraftNotice() {
  return (
    <p className="notice">
      Template draft — complete this page for the actual product before a public
      or commercial launch.
    </p>
  );
}

export function TermsPage() {
  return (
    <article>
      <h1>Terms of service draft</h1>
      <DraftNotice />
      <p>
        Specify the service operator, permitted use, account responsibilities,
        service limitations, contact details, and applicable terms for the
        product you build.
      </p>
      <p>No subscription or commercial service is offered by this starter.</p>
    </article>
  );
}

export function PrivacyPage() {
  return (
    <article>
      <h1>Privacy policy draft</h1>
      <DraftNotice />
      <p>
        The sample workspace creates an anonymous user and session in the
        configured D1 database. A session cookie lets the browser use the demo
        API.
      </p>
      <p>
        Submitted sample text is processed in the request; this starter does not
        save it as a database record or send it to a sponsor. Session metadata
        can include an IP address and user agent through the authentication
        library.
      </p>
      <p>
        Before launch, document the actual operator, data retention and deletion
        process, hosting providers, analytics, contacts, and any additional
        processing you enable.
      </p>
    </article>
  );
}

export function RefundPage() {
  return (
    <article>
      <h1>Refund policy draft</h1>
      <DraftNotice />
      <p>
        This starter does not accept payments, so no purchase or refund service
        is active.
      </p>
      <p>
        Before enabling payments, define the product’s refund terms,
        cancellation process, support address, and payment provider
        responsibilities.
      </p>
    </article>
  );
}
