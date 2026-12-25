import { describe, expect, it } from "vitest";
import { importWorkspace, parseWorkspace } from "./storage";

function backupWithProjects(count: number): string {
  return JSON.stringify({
    version: 1,
    activeProjectId: "project-1",
    pro: { unlocked: true, instanceId: "stolen-state" },
    projects: Array.from({ length: count }, (_, index) => ({
      id: `project-${index + 1}`,
      name: `Client ${index + 1}`,
      client: `Client ${index + 1}`,
      requests: [],
    })),
  });
}

describe("workspace backup parsing", () => {
  it("restores projects and defaults missing optional fields", () => {
    const workspace = parseWorkspace(
      JSON.stringify({
        version: 1,
        activeProjectId: "project-1",
        projects: [
          {
            id: "project-1",
            name: "Client site",
            client: "Taylor",
            requests: [
              { id: "request-1", title: "Extra page", hours: 2 },
            ],
          },
        ],
      }),
    );

    expect(workspace.activeProjectId).toBe("project-1");
    expect(workspace.projects[0]?.currency).toBe("USD");
    expect(workspace.projects[0]?.requests[0]?.status).toBe("draft");
    expect(workspace.projects[0]?.requests[0]?.included).toBe(true);
    expect(workspace.pro.unlocked).toBe(false);
  });

  it("rejects unsupported versions and malformed projects", () => {
    expect(() => parseWorkspace('{"version":2,"projects":[]}')).toThrow();
    expect(() =>
      parseWorkspace('{"version":1,"projects":[{"id":"bad"}]}'),
    ).toThrow();
  });

  it("preserves the current license state when importing a backup", () => {
    const restored = importWorkspace(backupWithProjects(1), {
      unlocked: false,
    });

    expect(restored.projects).toHaveLength(1);
    expect(restored.pro).toEqual({ unlocked: false });
  });

  it("blocks free imports that contain multiple client projects", () => {
    expect(() =>
      importWorkspace(backupWithProjects(2), { unlocked: false }),
    ).toThrow(/more than one client project/);
  });

  it("allows Pro imports and keeps the active instance", () => {
    const restored = importWorkspace(backupWithProjects(2), {
      unlocked: true,
      instanceId: "current-instance",
    });

    expect(restored.projects).toHaveLength(2);
    expect(restored.pro).toEqual({
      unlocked: true,
      instanceId: "current-instance",
    });
  });
});
