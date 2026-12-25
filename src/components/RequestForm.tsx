import { useState, type FormEvent } from "react";
import type {
  ChangeRequest,
  Currency,
  RequestInput,
  RequestStatus,
} from "../types";
import { formatMoney, requestAmount } from "../lib/calculations";
import { Modal } from "./Modal";

interface RequestFormProps {
  request?: ChangeRequest;
  currency: Currency;
  defaultRate: number;
  onSave: (input: RequestInput) => void;
  onClose: () => void;
}

const STATUSES: { value: RequestStatus; label: string }[] = [
  { value: "draft", label: "Draft" },
  { value: "sent", label: "Sent to client" },
  { value: "approved", label: "Approved" },
  { value: "declined", label: "Declined" },
];

export function RequestForm({
  request,
  currency,
  defaultRate,
  onSave,
  onClose,
}: RequestFormProps) {
  const [form, setForm] = useState<RequestInput>(() => ({
    title: request?.title ?? "",
    details: request?.details ?? "",
    hours: request?.hours ?? 2,
    hourlyRate: request?.hourlyRate ?? defaultRate,
    delayDays: request?.delayDays ?? 1,
    status: request?.status ?? "draft",
  }));

  const update = <K extends keyof RequestInput>(key: K, value: RequestInput[K]) => {
    setForm((current) => ({ ...current, [key]: value }));
  };

  const submit = (event: FormEvent) => {
    event.preventDefault();
    onSave({
      ...form,
      title: form.title.trim(),
      details: form.details.trim(),
      hours: Math.max(0, form.hours),
      hourlyRate: Math.max(0, form.hourlyRate),
      delayDays: Math.max(0, Math.trunc(form.delayDays)),
    });
  };

  return (
    <Modal
      title={request ? "Edit requested work" : "Add requested work"}
      description="Estimate the extra effort and its effect on the delivery date."
      onClose={onClose}
    >
      <form onSubmit={submit}>
        <div className="modal-body form-stack">
          <label className="field">
            <span>Request title *</span>
            <input
              autoFocus
              required
              value={form.title}
              onChange={(event) => update("title", event.target.value)}
              placeholder="Add a product page"
            />
          </label>
          <label className="field">
            <span>Details</span>
            <textarea
              rows={3}
              value={form.details}
              onChange={(event) => update("details", event.target.value)}
              placeholder="What exactly did the client ask for?"
            />
          </label>
          <div className="form-grid three-columns">
            <label className="field">
              <span>Hours</span>
              <input
                type="number"
                min="0"
                step="0.25"
                required
                value={form.hours}
                onChange={(event) => update("hours", Number(event.target.value))}
              />
            </label>
            <label className="field">
              <span>Rate / hour</span>
              <input
                type="number"
                min="0"
                step="0.01"
                required
                value={form.hourlyRate}
                onChange={(event) =>
                  update("hourlyRate", Number(event.target.value))
                }
              />
            </label>
            <label className="field">
              <span>Delay in days</span>
              <input
                type="number"
                min="0"
                step="1"
                required
                value={form.delayDays}
                onChange={(event) =>
                  update("delayDays", Number(event.target.value))
                }
              />
              <small>Calendar days</small>
            </label>
          </div>
          <label className="field">
            <span>Status</span>
            <select
              value={form.status}
              onChange={(event) =>
                update("status", event.target.value as RequestStatus)
              }
            >
              {STATUSES.map((status) => (
                <option key={status.value} value={status.value}>
                  {status.label}
                </option>
              ))}
            </select>
          </label>
          <div className="estimate-preview">
            <span>Estimated addition</span>
            <strong>
              {formatMoney(requestAmount(form), currency)}
            </strong>
          </div>
        </div>
        <div className="modal-footer modal-footer-end">
          <button type="button" className="button button-secondary" onClick={onClose}>
            Cancel
          </button>
          <button type="submit" className="button button-primary">
            {request ? "Save changes" : "Add request"}
          </button>
        </div>
      </form>
    </Modal>
  );
}
