import { useEffect, useState } from "react";
import { createRoot } from "react-dom/client";
import {
  ArrowRight,
  Check,
  Copy,
  Download,
  FileCheck2,
  ShieldCheck,
} from "lucide-react";
import { initializeAnalytics, trackEvent } from "./lib/analytics";
import { resolveAttribution, withAttribution } from "./lib/attribution";
import { copyText } from "./lib/clipboard";
import "./styles.css";
import "./styles/pilot.css";
import "./styles/template.css";

const TEMPLATE_ATTRIBUTION = {
  utm_source: "template",
  utm_medium: "seo",
  utm_campaign: "free_change_order_template",
};

const TEMPLATE_TEXT = `FREELANCE CHANGE ORDER

Change order number: [CO-001]
Date: [Date]
Project: [Project name]
Client: [Client / company]
Prepared by: [Your name / business]
Original agreement: [Proposal, contract, or statement of work date]

1. REASON FOR THIS CHANGE
On [date], the client requested [summarize the request]. This request is outside the original scope because [reference the original deliverables, exclusions, or approved milestone].

2. ADDITIONAL WORK INCLUDED
- [Deliverable or task]
- [Deliverable or task]
- [Number of revision rounds, if applicable]

EXPLICITLY NOT INCLUDED
- [Related work that is not part of this change]
- [Additional revisions, new pages, extra meetings, or other exclusions]
Any work not listed above requires a separate written change order.

3. FEES AND PAYMENT
Additional labor: [hours] hours x [rate and currency]/hour = [amount]
Additional expenses: [description] = [amount]
Other fees: [description] = [amount]
ADDITIONAL TOTAL: [currency and total]

Pricing basis: [Fixed fee / hourly estimate with a cap].
Payment terms: [For example, 50% approval deposit and the remaining 50% within 7 days of invoice].
This fee is [in addition to / a credit against] the original project fee of [original amount].

4. TIMELINE
Original delivery date: [Date]
Additional delay: [number] [business/calendar] days
Revised delivery date: [Date]
The revised timeline assumes [client feedback, content, access, approvals, or dependencies] are received by [dates]. Any later dependency may require another schedule update.

5. CLIENT APPROVAL
By approving this change order, the client agrees to the additional scope, fees, payment terms, and revised timeline above. Work will begin after [written approval / required deposit / both].

Client name: [Name]
Signature or written approval: [Signature / email confirmation]
Date: [Date]

Freelancer name: [Name]
Signature: [Signature]
Date: [Date]

6. RELATION TO ORIGINAL AGREEMENT
All other terms of the original agreement remain unchanged. If there is a conflict, this change order applies only to the additional work described above.
`;

const SECTIONS = [
  ["Reference details", "Link the change to the project, client, original proposal, and a unique change-order number."],
  ["Reason and scope", "Describe the new request and the boundary of the work being added. List meaningful exclusions."],
  ["Price and payment", "Show hours, rates, expenses, taxes if applicable, the total, and when payment is due."],
  ["Schedule impact", "State the original date, added delay, revised date, and client dependencies that can affect it."],
  ["Approval", "Identify whether email, a signature, a deposit, or a combination is required before work starts."],
];

const FAQS = [
  {
    question: "What is a freelance change order?",
    answer:
      "A freelance change order is a written addendum to an existing project. It records extra work, its price, any deadline change, and the client's approval before the additional work begins.",
  },
  {
    question: "Is a change order the same as an invoice?",
    answer:
      "No. A change order agrees to new scope, fees, and timing before or during the work. An invoice requests payment after the agreed payment milestone has been reached. The approved change order can be referenced on the invoice.",
  },
  {
    question: "When should a freelancer send a change order?",
    answer:
      "Send one when a request goes beyond the agreed deliverables, revisions, meetings, or timeline and will add cost or delay. For a small request, a concise written confirmation may be enough, but the same core terms should still be approved.",
  },
  {
    question: "How should extra client work be priced?",
    answer:
      "Estimate the labor, expenses, revisions, project management, and schedule impact. You can use a fixed fee when the scope is clear or an hourly estimate with a cap when requirements are uncertain. The commercial terms should match your original contract and local tax rules.",
  },
  {
    question: "Can a client approve a change order by email?",
    answer:
      "Email approval may provide useful written evidence, but its legal effect depends on your contract, location, and how the approval is worded. Check your agreement and get local legal advice if a significant amount or dispute is involved.",
  },
  {
    question: "What if the client refuses to approve the change?",
    answer:
      "Do not assume the extra work is authorized. Restate the original scope, offer narrower options, and document any agreement. If the client insists on work outside the contract, follow the dispute, cancellation, or pause terms in your original agreement.",
  },
];

const faqSchema = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: FAQS.map((faq) => ({
    "@type": "Question",
    name: faq.question,
    acceptedAnswer: {
      "@type": "Answer",
      text: faq.answer,
    },
  })),
};

function TemplatePage() {
  const [copyState, setCopyState] = useState<"idle" | "copied" | "error">("idle");
  const attribution = resolveAttribution(window.location.search, TEMPLATE_ATTRIBUTION);
  const appUrl = withAttribution("./", attribution);
  const pilotUrl = withAttribution("./pilot.html#pilot", attribution);

  useEffect(() => {
    initializeAnalytics();
    trackEvent("template_page_viewed");
  }, []);

  async function handleCopy() {
    try {
      await copyText(TEMPLATE_TEXT);
      setCopyState("copied");
      trackEvent("change_order_template_copied");
    } catch {
      setCopyState("error");
    }
  }

  function handleDownload() {
    const blob = new Blob([TEMPLATE_TEXT], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "freelance-change-order-template.txt";
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
    trackEvent("change_order_template_downloaded");
  }

  return (
    <div className="pilot-site template-site">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }}
      />
      <header className="pilot-header">
        <a className="pilot-brand" href="./pilot.html" aria-label="ChangePilot home">
          <span className="pilot-brand-mark"><FileCheck2 size={19} /></span>
          <span>ChangePilot</span>
        </a>
        <nav className="pilot-nav" aria-label="Main navigation">
          <a href="./template.html" aria-current="page">Free template</a>
          <a href="./pilot.html#workflow">How it works</a>
          <a className="button button-small button-secondary" href={appUrl}>
            Open app <ArrowRight size={15} />
          </a>
        </nav>
      </header>

      <main>
        <section className="template-hero">
          <div className="template-breadcrumb">
            <a href="./pilot.html">ChangePilot</a>
            <span>/</span>
            <span>Free change order template</span>
          </div>
          <p className="pilot-kicker">Free business document</p>
          <h1>Freelance change order template</h1>
          <p className="template-lede">
            Put extra scope, price, deadline impact, and approval in one written
            agreement. Copy the template below or generate a formatted change
            order from your actual project details.
          </p>
          <div className="template-actions">
            <button className="button button-primary" type="button" onClick={handleCopy}>
              {copyState === "copied" ? <Check size={17} /> : <Copy size={17} />}
              {copyState === "copied" ? "Copied to clipboard" : "Copy template"}
            </button>
            <button className="button button-secondary" type="button" onClick={handleDownload}>
              <Download size={17} /> Download .txt
            </button>
            <a className="button button-secondary" href={appUrl}>
              Generate automatically <ArrowRight size={17} />
            </a>
          </div>
          <p className="template-copy-status" role="status" aria-live="polite">
            {copyState === "copied" && "Template copied. Replace the bracketed fields with your project details."}
            {copyState === "error" && "Copy was blocked by the browser. Select the template text and copy it manually."}
          </p>
        </section>

        <section className="template-anatomy" aria-labelledby="anatomy-title">
          <div className="template-section-inner">
            <div className="template-section-heading">
              <p className="pilot-kicker">Before you send it</p>
              <h2 id="anatomy-title">The five parts that prevent ambiguity</h2>
            </div>
            <ol className="template-anatomy-list">
              {SECTIONS.map(([title, description], index) => (
                <li key={title}>
                  <span>{String(index + 1).padStart(2, "0")}</span>
                  <div>
                    <h3>{title}</h3>
                    <p>{description}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </section>

        <section className="template-document-section" aria-labelledby="document-title">
          <div className="template-section-inner template-document-layout">
            <aside className="template-document-aside">
              <p className="pilot-kicker">Ready to customize</p>
              <h2 id="document-title">Copy the full template</h2>
              <p>
                Replace every bracketed placeholder and remove sections that do
                not apply. Keep the exclusions and approval wording if the
                request could expand further.
              </p>
              <div className="template-aside-note">
                <ShieldCheck size={19} />
                <p>
                  This is a general informational template, not legal advice.
                  Review it against your contract, tax obligations, and local law.
                </p>
              </div>
            </aside>
            <div className="template-paper">
              <div className="template-paper-topbar">
                <span>change-order-template.txt</span>
                <button type="button" onClick={handleCopy} aria-label="Copy change order template">
                  {copyState === "copied" ? <Check size={16} /> : <Copy size={16} />}
                  {copyState === "copied" ? "Copied" : "Copy"}
                </button>
              </div>
              <pre>{TEMPLATE_TEXT}</pre>
            </div>
          </div>
        </section>

        <section className="template-example" aria-labelledby="example-title">
          <div className="template-section-inner template-example-grid">
            <div>
              <p className="pilot-kicker">Simple example</p>
              <h2 id="example-title">A small request still has a cost.</h2>
              <p>
                Suppose a client asks for two extra landing pages after approving
                a five-page website. The original proposal included five pages
                and one revision round.
              </p>
            </div>
            <dl>
              <div><dt>Additional design and build</dt><dd>10 hours x $80 = $800</dd></div>
              <div><dt>Additional copy editing</dt><dd>2 hours x $65 = $130</dd></div>
              <div><dt>Revised delivery</dt><dd>5 business days later</dd></div>
              <div><dt>Approval condition</dt><dd>50% deposit before scheduling</dd></div>
              <div className="template-example-total"><dt>Additional fixed fee</dt><dd>$930</dd></div>
            </dl>
            <p className="template-example-disclaimer">
              These numbers are an illustration only, not recommended rates.
              Account for your own costs, scope, revisions, and contract terms.
            </p>
          </div>
        </section>

        <section className="template-faq" aria-labelledby="faq-title">
          <div className="template-section-inner template-faq-layout">
            <div className="template-faq-heading">
              <p className="pilot-kicker">Common questions</p>
              <h2 id="faq-title">Change order FAQ</h2>
            </div>
            <div className="template-faq-list">
              {FAQS.map((faq) => (
                <details key={faq.question}>
                  <summary>{faq.question}</summary>
                  <p>{faq.answer}</p>
                </details>
              ))}
            </div>
          </div>
        </section>

        <section className="template-bottom-cta">
          <div className="template-section-inner">
            <div>
              <p className="pilot-kicker">Faster than editing placeholders</p>
              <h2>Turn the request into a complete change order.</h2>
              <p>Add tasks, hours, rates, and delay days. ChangePilot calculates the total and revised date, then prepares the client message and document.</p>
            </div>
            <div className="template-bottom-actions">
              <a className="button button-primary" href={appUrl}>
                Open the free app <ArrowRight size={17} />
              </a>
              <a className="button button-secondary" href={pilotUrl}>
                Paid pilot details
              </a>
            </div>
          </div>
        </section>
      </main>

      <footer className="pilot-footer">
        <span>ChangePilot - Clear scope. Clear agreements.</span>
        <div>
          <a href="./template.html">Free template</a>
          <a href="./pilot.html">Pilot</a>
          <a href={appUrl}>Open app</a>
        </div>
      </footer>
    </div>
  );
}

createRoot(document.getElementById("root")!).render(<TemplatePage />);
