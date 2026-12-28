import { useEffect } from "react";
import { createRoot } from "react-dom/client";
import {
  ArrowRight,
  Check,
  FileCheck2,
  MessagesSquare,
  ShieldCheck,
  Timer,
} from "lucide-react";
import { initializeAnalytics, trackEvent } from "./lib/analytics";
import {
  readAttribution,
  withAttribution,
} from "./lib/attribution";
import { getPilotApplications, type PilotApplicationChannel } from "./lib/pilot";
import "./styles.css";
import "./styles/pilot.css";

function PilotPage() {
  const issueUrl = import.meta.env.VITE_PILOT_ISSUE_URL as string | undefined;
  const pilotFormUrl = import.meta.env.VITE_PILOT_FORM_URL as string | undefined;
  const feedbackUrl = import.meta.env.VITE_FEEDBACK_URL as string | undefined;
  const checkoutUrl = import.meta.env.VITE_PRO_CHECKOUT_URL as string | undefined;
  const supportEmail = import.meta.env.VITE_SUPPORT_EMAIL as string | undefined;
  const price = (import.meta.env.VITE_PRO_PRICE as string | undefined) || "$19";
  const attribution = readAttribution(window.location.search);
  const eventProps: Record<string, string> = {};
  if (attribution.utm_source) eventProps.source = attribution.utm_source;
  const demoUrl = withAttribution("./", attribution);
  const applications = getPilotApplications({
    issueUrl,
    formUrl: pilotFormUrl,
    supportEmail,
    price,
  }, attribution);
  const primaryApplication = applications[0];
  const primaryPilotUrl = checkoutUrl || primaryApplication?.href;
  const applicationLinkNames: Record<PilotApplicationChannel, string> = {
    github: "GitHub issue",
    form: "Private application form",
    email: "Email",
  };

  function trackApplication(channel: PilotApplicationChannel) {
    trackEvent("pilot_apply_clicked", { ...eventProps, channel });
  }

  useEffect(() => {
    initializeAnalytics();
    trackEvent("pilot_page_viewed", eventProps);
  }, []);

  return (
    <div className="pilot-site">
      <header className="pilot-header">
        <a className="pilot-brand" href="./pilot.html" aria-label="ChangePilot home">
          <span className="pilot-brand-mark"><FileCheck2 size={19} /></span>
          <span>ChangePilot</span>
        </a>
        <nav className="pilot-nav" aria-label="Main navigation">
          <a href="./template.html">Free template</a>
          <a href="#workflow">How it works</a>
          <a className="button button-small button-secondary" href={demoUrl}>
            Open demo <ArrowRight size={15} />
          </a>
        </nav>
      </header>

      <main>
        <section className="pilot-hero">
          <p className="pilot-kicker">For freelancers and small studios</p>
          <h1>ChangePilot</h1>
          <p className="pilot-headline">
            Turn one small change into a clear price and deadline.
          </p>
          <p className="pilot-subtitle">
            Estimate extra work, generate a professional change order, and send
            the client a message they can approve. No account required.
          </p>
          <div className="pilot-actions">
            <a
              className="button button-primary"
              href={demoUrl}
              onClick={() => trackEvent("pilot_demo_clicked", eventProps)}
            >
              Try the interactive demo <ArrowRight size={17} />
            </a>
            {primaryPilotUrl && (
              <a
                className="button button-secondary"
                href={primaryPilotUrl}
                target={primaryPilotUrl.startsWith("http") ? "_blank" : undefined}
                rel="noreferrer"
                onClick={() => trackEvent(checkoutUrl ? "pilot_checkout_clicked" : "pilot_apply_clicked", {
                  ...eventProps,
                  channel: primaryApplication?.channel || "unknown",
                })}
              >
                {checkoutUrl ? `Get Pro for ${price}` : "Apply for the paid pilot"}
              </a>
            )}
          </div>
          <ul className="pilot-trust-list" aria-label="Product facts">
            <li><Check size={15} /> Editable example project</li>
            <li><Check size={15} /> JSON backup</li>
            <li><Check size={15} /> Browser-local by default</li>
          </ul>
        </section>

        <section className="pilot-product-shot" aria-label="ChangePilot application preview">
          <img
            src="./og.png"
            alt="ChangePilot workspace showing requests, pricing, timeline impact, and a change order"
            width="1200"
            height="630"
          />
        </section>

        <section className="pilot-workflow" id="workflow">
          <div className="pilot-section-heading">
            <p className="pilot-kicker">A shorter path from request to approval</p>
            <h2>Keep the work, fee, and due date connected.</h2>
          </div>
          <div className="pilot-steps">
            <article>
              <span>01</span>
              <Timer size={22} />
              <h3>Estimate the change</h3>
              <p>Add hours, rate, and delay days. ChangePilot calculates the additional total and revised date.</p>
            </article>
            <article>
              <span>02</span>
              <FileCheck2 size={22} />
              <h3>Send the agreement</h3>
              <p>Generate an English change order, copy a client message, or print a PDF with your terms.</p>
            </article>
            <article>
              <span>03</span>
              <MessagesSquare size={22} />
              <h3>Track the response</h3>
              <p>Mark requests as sent or approved and keep every selected change visible in one workspace.</p>
            </article>
          </div>
        </section>

        <section className="pilot-offer-section" id="pilot">
          <div className="pilot-offer-copy">
            <p className="pilot-kicker">Paid pilot</p>
            <h2>Use it on a real client request.</h2>
            <p>
              I am looking for freelancers and small studios who regularly handle
              extra feature, design, copy, or revision requests. Test the workflow
              with a sanitized project, then decide whether it deserves a place in
              your client process.
            </p>
          </div>
          <div className="pilot-offer-card">
            <div className="pilot-price-row">
              <strong>{price}</strong>
              <span>one-time founding license</span>
            </div>
            <ul>
              <li><Check size={16} /> Unlimited client projects</li>
              <li><Check size={16} /> Custom payment and approval terms</li>
              <li><Check size={16} /> No ChangePilot branding on exported PDFs</li>
            </ul>
            {primaryApplication && !checkoutUrl ? (
              <a
                className="button button-primary button-full"
                href={primaryApplication.href}
                target={primaryApplication.href.startsWith("https:") ? "_blank" : undefined}
                rel="noreferrer"
                onClick={() => trackApplication(primaryApplication.channel)}
              >
                Apply for the pilot <ArrowRight size={17} />
              </a>
            ) : checkoutUrl ? (
              <a
                className="button button-primary button-full"
                href={checkoutUrl}
                target="_blank"
                rel="noreferrer"
                onClick={() => trackEvent("pilot_checkout_clicked", eventProps)}
              >
                Continue to secure checkout <ArrowRight size={17} />
              </a>
            ) : (
              <a className="button button-primary button-full" href="./">
                Open the free demo <ArrowRight size={17} />
              </a>
            )}
            {applications.length > 1 && !checkoutUrl && (
              <div className="pilot-alternatives" aria-label="Other pilot application methods">
                <span>Other ways to apply:</span>
                {applications.slice(1).map((application) => (
                  <a
                    key={application.channel}
                    href={application.href}
                    target={application.href.startsWith("https:") ? "_blank" : undefined}
                    rel="noreferrer"
                    onClick={() => trackApplication(application.channel)}
                  >
                    {applicationLinkNames[application.channel]}
                  </a>
                ))}
              </div>
            )}
            <p className="pilot-fineprint">
              No payment is taken by a pilot application. Actual checkout, license
              delivery, refund terms, and support terms must be confirmed before purchase.
            </p>
          </div>
        </section>

        <section className="pilot-privacy-note">
          <ShieldCheck size={21} />
          <div>
            <h3>Use sanitized client information.</h3>
            <p>
              The demo stores workspace data in this browser. Do not enter confidential
              contracts, real client contact details, or payment credentials in public
              feedback or pilot applications. JSON backups should be kept private.
            </p>
          </div>
        </section>
      </main>

      <footer className="pilot-footer">
        <span>ChangePilot - Clear scope. Clear agreements.</span>
        <div>
          <a href="./template.html">Free template</a>
          <a href="./">Open app</a>
          {feedbackUrl && (
            <a href={feedbackUrl} target="_blank" rel="noreferrer">
              Share feedback
            </a>
          )}
        </div>
      </footer>
    </div>
  );
}

createRoot(document.getElementById("root")!).render(<PilotPage />);
