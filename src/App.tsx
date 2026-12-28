import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowUpRight,
  CheckCircle2,
  Download,
  FileCheck2,
  FilePlus2,
  FolderKanban,
  Info,
  Menu,
  MessageCircleQuestion,
  Pencil,
  Plus,
  Settings,
  ShieldCheck,
  Trash2,
  Upload,
  X,
} from "lucide-react";
import type {
  Project,
  ProjectInput,
  RequestInput,
  RequestStatus,
  Workspace,
} from "./types";
import {
  addCalendarDays,
  calculateTotals,
  formatDate,
  formatHours,
  formatMoney,
  makeId,
  selectedRequests,
} from "./lib/calculations";
import { copyText } from "./lib/clipboard";
import {
  downloadBackup,
  importWorkspace,
  MAX_BACKUP_FILE_BYTES,
  loadWorkspace,
  saveWorkspace,
} from "./lib/storage";
import { createSampleProject } from "./lib/sample";
import { initializeAnalytics, trackEvent } from "./lib/analytics";
import {
  resolveAttribution,
  withAttribution,
  withIssueSource,
} from "./lib/attribution";
import { ProjectForm } from "./components/ProjectForm";
import { RequestForm } from "./components/RequestForm";
import { OrderPreview } from "./components/OrderPreview";
import { UpgradeDialog } from "./components/UpgradeDialog";

type ModalState =
  | { type: "new-project" }
  | { type: "project"; project: Project }
  | { type: "new-request" }
  | { type: "request"; requestId: string }
  | { type: "upgrade" }
  | null;

const STATUS_LABELS: Record<RequestStatus, string> = {
  draft: "Draft",
  sent: "Sent",
  approved: "Approved",
  declined: "Declined",
};

const APP_ATTRIBUTION = {
  utm_source: "app",
  utm_medium: "paywall",
  utm_campaign: "paid_pilot",
};

export default function App() {
  const [workspace, setWorkspace] = useState<Workspace>(loadWorkspace);
  const [modal, setModal] = useState<ModalState>(null);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [isMobileViewport, setIsMobileViewport] = useState(
    () => window.matchMedia("(max-width: 760px)").matches,
  );
  const [toast, setToast] = useState("");
  const toastTimer = useRef<number | undefined>(undefined);
  const backupInputRef = useRef<HTMLInputElement>(null);
  const sidebarRef = useRef<HTMLElement>(null);
  const menuButtonRef = useRef<HTMLButtonElement>(null);
  const sidebarCloseRef = useRef<HTMLButtonElement>(null);
  const wasMobileNavOpen = useRef(false);

  const activeProject = useMemo(
    () =>
      workspace.projects.find(
        (project) => project.id === workspace.activeProjectId,
      ) ?? null,
    [workspace.projects, workspace.activeProjectId],
  );
  const editingRequest =
    modal?.type === "request" && activeProject
      ? activeProject.requests.find((request) => request.id === modal.requestId)
      : undefined;
  const selected = activeProject ? selectedRequests(activeProject) : [];
  const totals = calculateTotals(selected);
  const revisedDate = activeProject
    ? addCalendarDays(activeProject.originalDueDate, totals.delayDays)
    : "";
  const realProjectCount = workspace.projects.filter(
    (project) => !project.isSample,
  ).length;
  const feedbackUrl = import.meta.env.VITE_FEEDBACK_URL as string | undefined;
  const attribution = resolveAttribution(window.location.search, APP_ATTRIBUTION);
  const homeUrl = withAttribution("./", attribution);
  const pilotUrl = withAttribution("./pilot.html", attribution);
  const feedbackHref = feedbackUrl
    ? withIssueSource(feedbackUrl, attribution)
    : undefined;

  useEffect(() => {
    initializeAnalytics();
  }, []);

  useEffect(() => {
    const media = window.matchMedia("(max-width: 760px)");
    const onChange = (event: MediaQueryListEvent) => {
      setIsMobileViewport(event.matches);
      if (!event.matches) setMobileNavOpen(false);
    };
    media.addEventListener("change", onChange);
    return () => media.removeEventListener("change", onChange);
  }, []);

  useEffect(() => {
    if (!isMobileViewport) return;

    if (!mobileNavOpen) {
      if (wasMobileNavOpen.current) {
        wasMobileNavOpen.current = false;
        menuButtonRef.current?.focus();
      }
      return;
    }

    wasMobileNavOpen.current = true;
    const focusTimer = window.setTimeout(() => sidebarCloseRef.current?.focus(), 0);
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setMobileNavOpen(false);
        return;
      }
      if (event.key !== "Tab" || !sidebarRef.current) return;

      const focusable = sidebarRef.current.querySelectorAll<HTMLElement>(
        'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])',
      );
      if (focusable.length === 0) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };

    document.addEventListener("keydown", onKeyDown);
    return () => {
      window.clearTimeout(focusTimer);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [isMobileViewport, mobileNavOpen]);

  const notify = useCallback((message: string) => {
    window.clearTimeout(toastTimer.current);
    setToast(message);
    toastTimer.current = window.setTimeout(() => setToast(""), 3200);
  }, []);

  useEffect(() => {
    if (!saveWorkspace(workspace)) {
      notify("Changes are not being saved in this browser. Export a JSON backup to keep them.");
    }
  }, [workspace, notify]);

  useEffect(() => {
    const onBeforePrint = () => trackEvent("change_order_printed");
    window.addEventListener("beforeprint", onBeforePrint);
    return () => window.removeEventListener("beforeprint", onBeforePrint);
  }, []);

  const selectProject = (projectId: string) => {
    setWorkspace((current) => ({ ...current, activeProjectId: projectId }));
    setMobileNavOpen(false);
  };

  const updateActiveProject = (
    updater: (project: Project) => Project,
  ): void => {
    setWorkspace((current) => ({
      ...current,
      projects: current.projects.map((project) =>
        project.id === current.activeProjectId
          ? { ...updater(project), updatedAt: new Date().toISOString() }
          : project,
      ),
    }));
  };

  const openNewProject = () => {
    if (!workspace.pro.unlocked && realProjectCount >= 1) {
      setModal({ type: "upgrade" });
      trackEvent("upgrade_paywall_opened", { source: "project_limit" });
      return;
    }
    setModal({ type: "new-project" });
  };

  const saveProject = (input: ProjectInput) => {
    if (modal?.type === "project") {
      updateActiveProject((project) => ({
        ...project,
        ...input,
        isSample: false,
      }));
      notify("Project settings saved.");
    } else {
      if (!workspace.pro.unlocked && realProjectCount >= 1) {
        setModal({ type: "upgrade" });
        return;
      }
      const now = new Date().toISOString();
      const project: Project = {
        ...input,
        id: makeId("project"),
        requests: [],
        createdAt: now,
        updatedAt: now,
      };
      setWorkspace((current) => ({
        ...current,
        projects: [...current.projects, project],
        activeProjectId: project.id,
      }));
      trackEvent("project_created");
      notify("Project created. Add the first extra request.");
    }
    setModal(null);
  };

  const deleteActiveProject = () => {
    if (!activeProject) return;
    const confirmed = window.confirm(
      `Delete “${activeProject.name}” and all of its requests? This cannot be undone. Download a backup first if needed.`,
    );
    if (!confirmed) return;

    setWorkspace((current) => {
      const remaining = current.projects.filter(
        (project) => project.id !== activeProject.id,
      );
      return {
        ...current,
        projects: remaining,
        activeProjectId: remaining[0]?.id ?? null,
      };
    });
    setModal(null);
    notify("Project deleted.");
  };

  const saveRequest = (input: RequestInput) => {
    if (!activeProject) return;
    if (modal?.type === "request" && editingRequest) {
      updateActiveProject((project) => ({
        ...project,
        requests: project.requests.map((request) =>
          request.id === editingRequest.id ? { ...request, ...input } : request,
        ),
      }));
      notify("Request updated.");
    } else {
      const request = {
        ...input,
        id: makeId("request"),
        included: true,
        createdAt: new Date().toISOString(),
      };
      updateActiveProject((project) => ({
        ...project,
        requests: [request, ...project.requests],
      }));
      trackEvent("change_request_created", {
        hours: input.hours,
        delay_days: input.delayDays,
      });
      notify("Request added to the change order.");
    }
    setModal(null);
  };

  const deleteRequest = (requestId: string, title: string) => {
    const confirmed = window.confirm(`Delete “${title}”?`);
    if (!confirmed) return;
    updateActiveProject((project) => ({
      ...project,
      requests: project.requests.filter((request) => request.id !== requestId),
    }));
    notify("Request deleted.");
  };

  const toggleIncluded = (requestId: string) => {
    updateActiveProject((project) => ({
      ...project,
      requests: project.requests.map((request) =>
        request.id === requestId
          ? { ...request, included: !request.included }
          : request,
      ),
    }));
  };

  const setAllIncluded = (included: boolean) => {
    updateActiveProject((project) => ({
      ...project,
      requests: project.requests.map((request) => ({ ...request, included })),
    }));
  };

  const markSelected = (status: RequestStatus) => {
    const selectedIds = new Set(selected.map((request) => request.id));
    updateActiveProject((project) => ({
      ...project,
      requests: project.requests.map((request) =>
        selectedIds.has(request.id) ? { ...request, status } : request,
      ),
    }));
    notify(
      status === "approved"
        ? "Selected requests marked as approved."
        : "Selected requests marked as sent.",
    );
    trackEvent("request_status_changed", { status });
  };

  const handleCopy = async (text: string) => {
    try {
      await copyText(text);
      notify("Client message copied.");
      trackEvent("client_message_copied");
    } catch {
      notify("Copy failed. Select the message text and copy manually.");
    }
  };

  const activatePro = (instanceId?: string) => {
    setWorkspace((current) => ({
      ...current,
      pro: {
        unlocked: true,
        activatedAt: new Date().toISOString(),
        instanceId,
      },
    }));
    setModal(null);
    notify("Pro is active on this browser.");
    trackEvent("pro_activated");
  };

  const loadExample = () => {
    const sample = createSampleProject();
    setWorkspace((current) => ({
      ...current,
      projects: [...current.projects, sample],
      activeProjectId: sample.id,
    }));
  };

  const backup = () => {
    downloadBackup(workspace);
    notify("Workspace backup downloaded.");
  };

  const restoreBackup = async (
    event: React.ChangeEvent<HTMLInputElement>,
  ): Promise<void> => {
    const input = event.currentTarget;
    const file = input.files?.[0];
    input.value = "";
    if (!file) return;

    if (file.size > MAX_BACKUP_FILE_BYTES) {
      notify("That backup is larger than 2 MB. Choose a valid ChangePilot JSON file.");
      return;
    }

    let restored: Workspace;
    try {
      restored = importWorkspace(await file.text(), workspace.pro);
    } catch (error) {
      notify(
        error instanceof Error
          ? error.message
          : "Could not import that backup.",
      );
      return;
    }

    const confirmed = window.confirm(
      `Import “${file.name}” and replace the projects currently saved in this browser? Download a backup first if you need one.`,
    );
    if (!confirmed) return;

    setWorkspace(restored);
    setModal(null);
    setMobileNavOpen(false);
    notify("Workspace backup imported.");
  };

  return (
    <div className="app-shell">
      {mobileNavOpen && (
        <button
          type="button"
          className="sidebar-scrim"
          aria-label="Close navigation"
          onClick={() => setMobileNavOpen(false)}
        />
      )}
      <aside
        ref={sidebarRef}
        id="project-navigation"
        className={`sidebar ${mobileNavOpen ? "sidebar-open" : ""}`}
        aria-label="Projects and workspace"
        inert={isMobileViewport && !mobileNavOpen ? true : undefined}
      >
        <div className="sidebar-brand-row">
          <a className="brand" href={homeUrl} aria-label="ChangePilot home">
            <span className="brand-mark"><FileCheck2 size={21} /></span>
            <span>ChangePilot</span>
          </a>
          <button
            ref={sidebarCloseRef}
            type="button"
            className="icon-button sidebar-close"
            onClick={() => setMobileNavOpen(false)}
            aria-label="Close navigation"
          >
            <X size={19} />
          </button>
        </div>

        <div className="sidebar-section-heading">
          <span>Projects</span>
          <button
            type="button"
            className="icon-button icon-button-small"
            onClick={openNewProject}
            aria-label="New project"
            title="New project"
          >
            <Plus size={17} />
          </button>
        </div>

        <nav className="project-nav" aria-label="Projects">
          {workspace.projects.length === 0 && (
            <p className="sidebar-empty">No projects yet.</p>
          )}
          {workspace.projects.map((project) => (
            <button
              key={project.id}
              type="button"
              className={`project-nav-item ${project.id === activeProject?.id ? "active" : ""}`}
              onClick={() => selectProject(project.id)}
            >
              <span className="project-nav-icon"><FolderKanban size={16} /></span>
              <span className="project-nav-copy">
                <strong>{project.name || "Untitled project"}</strong>
                <span>
                  {project.client || "No client"}
                  {project.isSample ? " · Example" : ""}
                </span>
              </span>
              {project.requests.filter((request) => request.included).length > 0 && (
                <span className="project-count">
                  {project.requests.filter((request) => request.included).length}
                </span>
              )}
            </button>
          ))}
        </nav>

        <div className="sidebar-bottom">
          <div className="plan-card">
            <div className="plan-heading">
              <span>{workspace.pro.unlocked ? "Pro workspace" : "Free plan"}</span>
              {workspace.pro.unlocked ? (
                <ShieldCheck size={16} />
              ) : (
                <span className="plan-tag">BETA</span>
              )}
            </div>
            {workspace.pro.unlocked ? (
              <p>Unlimited projects and custom terms are enabled.</p>
            ) : (
              <>
                <div className="usage-label">
                  <span>{Math.min(realProjectCount, 1)} of 1 client project</span>
                </div>
                <div className="usage-track" aria-hidden="true">
                  <span style={{ width: `${realProjectCount > 0 ? 100 : 0}%` }} />
                </div>
                <button
                  type="button"
                  className="upgrade-link"
                  onClick={() => setModal({ type: "upgrade" })}
                >
                  Upgrade to Pro <ArrowUpRight size={15} />
                </button>
              </>
            )}
          </div>

          <div className="sidebar-utilities">
            <button type="button" onClick={backup}>
              <Download size={16} /> Download backup
            </button>
            <button
              type="button"
              onClick={() => backupInputRef.current?.click()}
            >
              <Upload size={16} /> Import backup
            </button>
            <input
              ref={backupInputRef}
              type="file"
              accept="application/json,.json"
              onChange={restoreBackup}
              aria-label="Import workspace backup"
              hidden
            />
            {feedbackHref && (
              <a href={feedbackHref} target="_blank" rel="noreferrer">
                <MessageCircleQuestion size={16} /> Share feedback
              </a>
            )}
            <span className="local-note">
              <ShieldCheck size={13} /> Saved in this browser
            </span>
          </div>
        </div>
      </aside>

      <main className="main-area" inert={isMobileViewport && mobileNavOpen ? true : undefined}>
        <div className="mobile-topbar">
          <button
            ref={menuButtonRef}
            type="button"
            className="icon-button"
            onClick={() => setMobileNavOpen(true)}
            aria-label="Open navigation"
            aria-controls="project-navigation"
            aria-expanded={mobileNavOpen}
          >
            <Menu size={20} />
          </button>
          <span className="mobile-brand">ChangePilot</span>
          <button
            type="button"
            className="icon-button"
            onClick={openNewProject}
            aria-label="New project"
          >
            <Plus size={20} />
          </button>
        </div>

        {!activeProject ? (
          <section className="empty-workspace">
            <span className="empty-icon"><FilePlus2 size={30} /></span>
            <span className="eyebrow">SCOPE CHANGE WORKSPACE</span>
            <h1>Make every extra request explicit.</h1>
            <p>
              Turn “can you just add this?” into a priced change order with a
              revised deadline and a clear approval trail.
            </p>
            <div className="empty-actions">
              <button type="button" className="button button-primary" onClick={openNewProject}>
                <Plus size={17} /> Create your first project
              </button>
              {workspace.projects.length === 0 && (
                <button type="button" className="button button-secondary" onClick={loadExample}>
                  Load example
                </button>
              )}
            </div>
          </section>
        ) : (
          <div className="workspace-content">
            {activeProject.isSample && (
              <div className="sample-banner">
                <Info size={16} />
                <span>
                  This example shows the workflow. Edit its settings to make it
                  yours, or start a separate project.
                </span>
                <button
                  type="button"
                  onClick={() => setModal({ type: "project", project: activeProject })}
                >
                  Make it mine
                </button>
              </div>
            )}

            <header className="project-header">
              <div className="project-heading">
                <div className="project-title-row">
                  <h1>{activeProject.name}</h1>
                  {activeProject.isSample && <span className="sample-badge">EXAMPLE</span>}
                </div>
                <p>
                  <span>{activeProject.client || "No client"}</span>
                  <span className="meta-separator">/</span>
                  <span>{activeProject.senderBusiness || "Your business"}</span>
                  <span className="meta-separator">/</span>
                  <span>Original due {formatDate(activeProject.originalDueDate)}</span>
                </p>
              </div>
              <div className="project-header-actions">
                <button
                  type="button"
                  className="button button-secondary"
                  onClick={() => setModal({ type: "project", project: activeProject })}
                >
                  <Settings size={16} /> <span>Project settings</span>
                </button>
                <button
                  type="button"
                  className="button button-primary"
                  onClick={() => setModal({ type: "new-request" })}
                >
                  <Plus size={17} /> Add request
                </button>
              </div>
            </header>

            <details className="scope-disclosure">
              <summary>
                <span>Original agreed scope</span>
                <span>View baseline</span>
              </summary>
              <p>
                {activeProject.originalScope ||
                  "No original scope has been added. Open Project settings to add it."}
              </p>
            </details>

            <section className="metrics-band" aria-label="Change order totals">
              <div className="metric">
                <span>Additional value</span>
                <strong>{formatMoney(totals.amount, activeProject.currency)}</strong>
                <small>{totals.count} selected request{totals.count === 1 ? "" : "s"}</small>
              </div>
              <div className="metric">
                <span>Extra work</span>
                <strong>{formatHours(totals.hours)}</strong>
                <small>At the requested hourly rates</small>
              </div>
              <div className="metric">
                <span>Schedule impact</span>
                <strong>+{totals.delayDays} days</strong>
                <small>Calendar days</small>
              </div>
              <div className="metric metric-date">
                <span>Revised target</span>
                <strong>{revisedDate ? formatDate(revisedDate) : "Not set"}</strong>
                <small>From the original due date</small>
              </div>
            </section>

            <div className="workspace-grid">
              <section className="requests-panel" aria-labelledby="requests-title">
                <div className="panel-heading">
                  <div>
                    <h2 id="requests-title">Client requests</h2>
                    <p>Select what belongs in this change order.</p>
                  </div>
                  <button
                    type="button"
                    className="icon-button"
                    onClick={() => setModal({ type: "new-request" })}
                    aria-label="Add a client request"
                    title="Add a client request"
                  >
                    <Plus size={18} />
                  </button>
                </div>

                {activeProject.requests.length === 0 ? (
                  <div className="requests-empty">
                    <span><FilePlus2 size={24} /></span>
                    <h3>No extra requests yet</h3>
                    <p>Add the work your client asked for beyond the original scope.</p>
                    <button
                      type="button"
                      className="button button-secondary button-small"
                      onClick={() => setModal({ type: "new-request" })}
                    >
                      <Plus size={15} /> Add first request
                    </button>
                  </div>
                ) : (
                  <div className="request-list">
                    {activeProject.requests.map((request) => (
                      <article
                        key={request.id}
                        className={`request-row ${request.included ? "" : "request-excluded"}`}
                      >
                        <label className="request-check">
                          <input
                            type="checkbox"
                            checked={request.included}
                            onChange={() => toggleIncluded(request.id)}
                            aria-label={`Include ${request.title} in change order`}
                          />
                        </label>
                        <div className="request-main">
                          <div className="request-title-line">
                            <button
                              type="button"
                              className="request-title"
                              onClick={() => setModal({ type: "request", requestId: request.id })}
                            >
                              {request.title}
                            </button>
                            <span className={`status-badge status-${request.status}`}>
                              {STATUS_LABELS[request.status]}
                            </span>
                          </div>
                          {request.details && <p>{request.details}</p>}
                          <span className="request-rate">
                            {formatHours(request.hours)} ×{" "}
                            {formatMoney(request.hourlyRate, activeProject.currency)}/hr
                            {" · "}
                            +{request.delayDays} day{request.delayDays === 1 ? "" : "s"}
                          </span>
                        </div>
                        <div className="request-amount">
                          <strong>
                            {formatMoney(
                              request.hours * request.hourlyRate,
                              activeProject.currency,
                            )}
                          </strong>
                          <span>additional</span>
                        </div>
                        <div className="request-actions">
                          <button
                            type="button"
                            className="icon-button icon-button-small"
                            onClick={() => setModal({ type: "request", requestId: request.id })}
                            aria-label={`Edit ${request.title}`}
                            title="Edit request"
                          >
                            <Pencil size={15} />
                          </button>
                          <button
                            type="button"
                            className="icon-button icon-button-small delete-icon"
                            onClick={() => deleteRequest(request.id, request.title)}
                            aria-label={`Delete ${request.title}`}
                            title="Delete request"
                          >
                            <Trash2 size={15} />
                          </button>
                        </div>
                      </article>
                    ))}
                  </div>
                )}

                {activeProject.requests.length > 0 && (
                  <div className="requests-footer">
                    <span>
                      {selected.length} of {activeProject.requests.length} included
                    </span>
                    <button
                      type="button"
                      className="text-button"
                      onClick={() =>
                        setAllIncluded(selected.length !== activeProject.requests.length)
                      }
                    >
                      {selected.length === activeProject.requests.length
                        ? "Clear selection"
                        : "Select all"}
                    </button>
                  </div>
                )}
              </section>

              <OrderPreview
                project={activeProject}
                isPro={workspace.pro.unlocked}
                onToggleRequest={toggleIncluded}
                onStatusChange={markSelected}
                onCopy={handleCopy}
              />
            </div>
          </div>
        )}
      </main>

      {modal?.type === "new-project" && (
        <ProjectForm
          initialProject={activeProject ?? undefined}
          isPro={workspace.pro.unlocked}
          onSave={saveProject}
          onClose={() => setModal(null)}
        />
      )}
      {modal?.type === "project" && (
        <ProjectForm
          project={modal.project}
          isPro={workspace.pro.unlocked}
          onSave={saveProject}
          onDelete={deleteActiveProject}
          onClose={() => setModal(null)}
        />
      )}
      {modal?.type === "new-request" && activeProject && (
        <RequestForm
          currency={activeProject.currency}
          defaultRate={activeProject.hourlyRate}
          onSave={saveRequest}
          onClose={() => setModal(null)}
        />
      )}
      {modal?.type === "request" && activeProject && editingRequest && (
        <RequestForm
          request={editingRequest}
          currency={activeProject.currency}
          defaultRate={activeProject.hourlyRate}
          onSave={saveRequest}
          onClose={() => setModal(null)}
        />
      )}
      {modal?.type === "upgrade" && (
        <UpgradeDialog
          pilotUrl={pilotUrl}
          onClose={() => setModal(null)}
          onActivated={activatePro}
          onDevUnlock={() => activatePro()}
        />
      )}

      <div className={`toast ${toast ? "toast-visible" : ""}`} role="status" aria-live="polite">
        <CheckCircle2 size={17} />
        <span>{toast}</span>
      </div>
    </div>
  );
}
