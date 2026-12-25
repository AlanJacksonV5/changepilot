import { useState, type FormEvent } from "react";
import { LockKeyhole, Trash2 } from "lucide-react";
import type { Currency, Project, ProjectInput } from "../types";
import { CURRENCIES } from "../types";
import { addCalendarDays, todayISO } from "../lib/calculations";
import { Modal } from "./Modal";

interface ProjectFormProps {
  project?: Project;
  initialProject?: Project;
  isPro: boolean;
  onSave: (input: ProjectInput) => void;
  onDelete?: () => void;
  onClose: () => void;
}

const DEFAULT_TERMS =
  "Approval confirms the additional fee and timeline. Work is scheduled after written approval; 50% of the change order total is due before work begins.";

export function ProjectForm({
  project,
  initialProject,
  isPro,
  onSave,
  onDelete,
  onClose,
}: ProjectFormProps) {
  const [form, setForm] = useState<ProjectInput>(() => ({
    name: project?.name ?? "",
    client: project?.client ?? "",
    originalScope: project?.originalScope ?? "",
    currency: project?.currency ?? initialProject?.currency ?? "USD",
    hourlyRate: project?.hourlyRate ?? initialProject?.hourlyRate ?? 85,
    originalDueDate:
      project?.originalDueDate ?? addCalendarDays(todayISO(), 14),
    senderName: project?.senderName ?? initialProject?.senderName ?? "",
    senderBusiness:
      project?.senderBusiness ?? initialProject?.senderBusiness ?? "",
    orderReference: project?.orderReference ?? "CO-001",
    paymentTerms:
      project?.paymentTerms ??
      initialProject?.paymentTerms ??
      DEFAULT_TERMS,
  }));

  const update = <K extends keyof ProjectInput>(key: K, value: ProjectInput[K]) => {
    setForm((current) => ({ ...current, [key]: value }));
  };

  const submit = (event: FormEvent) => {
    event.preventDefault();
    onSave({
      ...form,
      name: form.name.trim(),
      client: form.client.trim(),
      originalScope: form.originalScope.trim(),
      senderName: form.senderName.trim(),
      senderBusiness: form.senderBusiness.trim(),
      orderReference: form.orderReference.trim() || "CO-001",
      paymentTerms: form.paymentTerms.trim(),
      hourlyRate: Math.max(0, form.hourlyRate),
    });
  };

  return (
    <Modal
      title={project ? "Project settings" : "Create a project"}
      description={
        project
          ? "Update the original scope and details used in every change order."
          : "Start with the agreement your client already approved."
      }
      onClose={onClose}
      size="large"
    >
      <form onSubmit={submit}>
        <div className="modal-body form-stack">
          <fieldset>
            <legend>Client and project</legend>
            <div className="form-grid two-columns">
              <label className="field">
                <span>Project name *</span>
                <input
                  autoFocus
                  required
                  value={form.name}
                  onChange={(event) => update("name", event.target.value)}
                  placeholder="Website redesign"
                />
              </label>
              <label className="field">
                <span>Client name *</span>
                <input
                  required
                  value={form.client}
                  onChange={(event) => update("client", event.target.value)}
                  placeholder="Sarah Chen"
                />
              </label>
            </div>
            <label className="field">
              <span>Original agreed scope</span>
              <textarea
                rows={3}
                value={form.originalScope}
                onChange={(event) => update("originalScope", event.target.value)}
                placeholder="What was included in the original proposal?"
              />
              <small>This appears on the change order to separate new work.</small>
            </label>
            <div className="form-grid three-columns">
              <label className="field">
                <span>Currency</span>
                <select
                  value={form.currency}
                  onChange={(event) =>
                    update("currency", event.target.value as Currency)
                  }
                >
                  {CURRENCIES.map((currency) => (
                    <option key={currency} value={currency}>
                      {currency}
                    </option>
                  ))}
                </select>
              </label>
              <label className="field">
                <span>Hourly rate</span>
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
                <span>Original due date</span>
                <input
                  type="date"
                  value={form.originalDueDate}
                  onChange={(event) =>
                    update("originalDueDate", event.target.value)
                  }
                />
              </label>
            </div>
          </fieldset>

          <fieldset>
            <legend>Your business</legend>
            <div className="form-grid two-columns">
              <label className="field">
                <span>Your name</span>
                <input
                  value={form.senderName}
                  onChange={(event) => update("senderName", event.target.value)}
                  placeholder="Alex Morgan"
                />
              </label>
              <label className="field">
                <span>Business name</span>
                <input
                  value={form.senderBusiness}
                  onChange={(event) =>
                    update("senderBusiness", event.target.value)
                  }
                  placeholder="Morgan Studio"
                />
              </label>
            </div>
            <label className="field">
              <span>Current change order reference</span>
              <input
                value={form.orderReference}
                onChange={(event) =>
                  update("orderReference", event.target.value)
                }
                placeholder="CO-001"
              />
            </label>
            <label className="field">
              <span className="field-label-row">
                Payment and approval terms
                {!isPro && (
                  <span className="pro-mini">
                    <LockKeyhole size={11} /> Pro customization
                  </span>
                )}
              </span>
              <textarea
                rows={3}
                readOnly={!isPro}
                className={!isPro ? "locked-input" : undefined}
                value={form.paymentTerms}
                onChange={(event) =>
                  update("paymentTerms", event.target.value)
                }
              />
              {!isPro && (
                <small>
                  The standard terms are included free. Upgrade to customize them.
                </small>
              )}
            </label>
          </fieldset>
        </div>
        <div className="modal-footer">
          <div>
            {project && onDelete && (
              <button
                type="button"
                className="button button-danger-ghost"
                onClick={onDelete}
              >
                <Trash2 size={16} /> Delete project
              </button>
            )}
          </div>
          <div className="button-row">
            <button type="button" className="button button-secondary" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="button button-primary">
              {project ? "Save changes" : "Create project"}
            </button>
          </div>
        </div>
      </form>
    </Modal>
  );
}
