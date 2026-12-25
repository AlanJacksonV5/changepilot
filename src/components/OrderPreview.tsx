import { useState } from "react";
import {
  Check,
  CheckCircle2,
  Copy,
  FileCheck2,
  FileText,
  MessageSquareText,
  Printer,
  Send,
} from "lucide-react";
import type { Project, RequestStatus } from "../types";
import {
  addCalendarDays,
  calculateTotals,
  formatDate,
  formatHours,
  formatMoney,
  requestAmount,
  selectedRequests,
  todayISO,
} from "../lib/calculations";
import { buildClientMessage } from "../lib/message";

interface OrderPreviewProps {
  project: Project;
  isPro: boolean;
  onToggleRequest: (requestId: string) => void;
  onStatusChange: (status: RequestStatus) => void;
  onCopy: (text: string) => void;
}

export function OrderPreview({
  project,
  isPro,
  onToggleRequest,
  onStatusChange,
  onCopy,
}: OrderPreviewProps) {
  const [tab, setTab] = useState<"document" | "message">("document");
  const requests = selectedRequests(project);
  const totals = calculateTotals(requests);
  const revisedDate = addCalendarDays(
    project.originalDueDate,
    totals.delayDays,
  );
  const clientMessage = buildClientMessage(project);
  const allApproved =
    requests.length > 0 &&
    requests.every((request) => request.status === "approved");

  const printOrder = () => {
    setTab("document");
    window.setTimeout(() => window.print(), 50);
  };

  return (
    <aside className="order-column" aria-label="Change order preview">
      <section className="order-panel">
        <div className="order-topbar no-print">
          <div className="segmented-control" role="tablist" aria-label="Order view">
            <button
              type="button"
              role="tab"
              aria-selected={tab === "document"}
              className={tab === "document" ? "active" : ""}
              onClick={() => setTab("document")}
            >
              <FileText size={15} /> Document
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={tab === "message"}
              className={tab === "message" ? "active" : ""}
              onClick={() => setTab("message")}
            >
              <MessageSquareText size={15} /> Client message
            </button>
          </div>
          <button
            type="button"
            className="icon-button print-button"
            onClick={printOrder}
            aria-label="Print or save as PDF"
            title="Print or save as PDF"
          >
            <Printer size={17} />
          </button>
        </div>

        {tab === "message" ? (
          <div className="message-view no-print">
            <div className="message-view-heading">
              <div>
                <h3>Ready to send</h3>
                <p>A clear summary generated from the selected requests.</p>
              </div>
              <button
                type="button"
                className="button button-primary button-small"
                onClick={() => onCopy(clientMessage)}
              >
                <Copy size={15} /> Copy
              </button>
            </div>
            <textarea
              className="client-message-text"
              readOnly
              value={clientMessage}
              aria-label="Client message"
              onFocus={(event) => event.currentTarget.select()}
            />
          </div>
        ) : (
          <div className="order-scroll-area">
            <article className="order-document" id="change-order-print">
              <header className="document-header">
                <div className="document-sender">
                  <span className="document-logo" aria-hidden="true">
                    <FileCheck2 size={19} />
                  </span>
                  <div>
                    <strong>{project.senderBusiness || "Your business"}</strong>
                    {project.senderName && <span>{project.senderName}</span>}
                  </div>
                </div>
                <div className="document-title-block">
                  <span>CHANGE ORDER</span>
                  <strong>{project.orderReference || "CO-001"}</strong>
                  <small>Issued {formatDate(todayISO())}</small>
                </div>
              </header>

              <section className="document-meta">
                <div>
                  <span>Prepared for</span>
                  <strong>{project.client || "Client name"}</strong>
                </div>
                <div>
                  <span>Project</span>
                  <strong>{project.name || "Project name"}</strong>
                </div>
                <div>
                  <span>Original due date</span>
                  <strong>{formatDate(project.originalDueDate)}</strong>
                </div>
                <div>
                  <span>Revised target</span>
                  <strong>{revisedDate ? formatDate(revisedDate) : "To confirm"}</strong>
                </div>
              </section>

              <section className="document-scope">
                <span>Original scope</span>
                <p>
                  {project.originalScope ||
                    "The original agreed scope has not been added yet."}
                </p>
              </section>

              <div className="document-line-table">
                <div className="document-line-head">
                  <span>Additional work</span>
                  <span>Amount</span>
                </div>
                {requests.length === 0 ? (
                  <div className="document-empty-line">
                    Select a request to include it in this change order.
                  </div>
                ) : (
                  requests.map((request) => (
                    <div className="document-line" key={request.id}>
                      <div>
                        <strong>{request.title}</strong>
                        {request.details && <p>{request.details}</p>}
                        <span>
                          {formatHours(request.hours)} ×{" "}
                          {formatMoney(request.hourlyRate, project.currency)} / hr
                          {" · "}
                          +{request.delayDays} day{request.delayDays === 1 ? "" : "s"}
                        </span>
                        <button
                          type="button"
                          className="document-remove no-print"
                          onClick={() => onToggleRequest(request.id)}
                        >
                          Remove from order
                        </button>
                      </div>
                      <strong>{formatMoney(requestAmount(request), project.currency)}</strong>
                    </div>
                  ))
                )}
              </div>

              <div className="document-summary">
                <div>
                  <span>Additional hours</span>
                  <strong>{formatHours(totals.hours)}</strong>
                </div>
                <div>
                  <span>Timeline impact</span>
                  <strong>
                    +{totals.delayDays} calendar day{totals.delayDays === 1 ? "" : "s"}
                  </strong>
                </div>
                <div className="document-total">
                  <span>Additional total</span>
                  <strong>{formatMoney(totals.amount, project.currency)}</strong>
                </div>
              </div>

              {project.paymentTerms && (
                <section className="document-terms">
                  <span>Approval and payment terms</span>
                  <p>{project.paymentTerms}</p>
                </section>
              )}

              <section className="approval-block">
                <p>
                  By approving this change order, the client agrees to the
                  additional fee and revised timeline above.
                </p>
                <div className="approval-lines">
                  <div><span>Client approval</span></div>
                  <div><span>Date</span></div>
                </div>
              </section>

              {!isPro && (
                <footer className="document-footer">
                  <span>Made with ChangePilot</span>
                  <span>Clear scope. Clear agreements.</span>
                </footer>
              )}
            </article>
          </div>
        )}

        <div className="order-footer no-print">
          {allApproved && (
            <div className="approved-banner" role="status">
              <CheckCircle2 size={16} /> All selected requests are approved.
            </div>
          )}
          <div className="order-action-row">
            <button
              type="button"
              className="button button-primary"
              onClick={() => onCopy(clientMessage)}
            >
              <Copy size={16} /> Copy client message
            </button>
            <button
              type="button"
              className="button button-secondary"
              onClick={printOrder}
            >
              <Printer size={16} /> PDF
            </button>
          </div>
          <div className="status-action-row">
            <button
              type="button"
              className="text-button"
              disabled={requests.length === 0}
              onClick={() => onStatusChange("sent")}
            >
              <Send size={14} /> Mark selected as sent
            </button>
            <button
              type="button"
              className="text-button approve-button"
              disabled={requests.length === 0}
              onClick={() => onStatusChange("approved")}
            >
              <Check size={15} /> Mark approved
            </button>
          </div>
        </div>
      </section>
    </aside>
  );
}
