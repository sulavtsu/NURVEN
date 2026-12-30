import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { PortalHeading, PortalUnavailable } from "@/components/portal-ui";
import { hasAnyRole } from "@/lib/authz/roles";
import { getPortalSession } from "@/lib/authz/portal";
import { createClient } from "@/lib/supabase/server";
import {
  createStaffTask,
  startStaffTask,
  submitStaffTask,
  reviewStaffTask,
} from "@/app/staff/actions";

export const metadata: Metadata = {
  title: "Staff tasks",
  description: "Assigned work and task submissions for NUVREN staff.",
  robots: { index: false, follow: false },
};
export const dynamic = "force-dynamic";

const managerRoles = ["super_admin", "administrator", "project_manager"] as const;

export default async function StaffTasksPage() {
  const portal = await getPortalSession();
  if (portal.status === "signed_out") redirect("/login");
  if (portal.status === "inactive") redirect("/account");
  if (portal.status === "unavailable") {
    return <section className="container-shell py-12"><PortalUnavailable /></section>;
  }
  if (portal.roles.length === 0) redirect("/account");

  const supabase = await createClient();
  const isManager = hasAnyRole(portal.roles, managerRoles);
  const [tasksResult, submissionsResult, staffResult] = await Promise.all([
    supabase
      .from("staff_tasks")
      .select("id, title, description, assigned_to, created_by, priority, status, due_at, created_at")
      .order("created_at", { ascending: false })
      .limit(100),
    supabase
      .from("task_submissions")
      .select("id, task_id, submitted_by, summary, deliverable_url, status, review_note, reviewed_by, reviewed_at, created_at")
      .order("created_at", { ascending: false })
      .limit(200),
    isManager ? supabase.rpc("list_assignable_staff") : Promise.resolve({ data: null, error: null }),
  ]);

  if (tasksResult.error || submissionsResult.error || (staffResult.error)) {
    console.error("Unable to load staff task workspace", {
      tasks: tasksResult.error?.code,
      submissions: submissionsResult.error?.code,
      staff: staffResult.error?.code,
    });
    throw new Error("The staff task workspace is temporarily unavailable.");
  }

  const tasks = tasksResult.data;
  const submissions = submissionsResult.data;

  return (
    <section className="container-shell py-12 md:py-16">
      <PortalHeading
        eyebrow="Staff workspace"
        title="Tasks"
        intro="Start assigned work, submit deliverables, and track manager decisions."
        email={portal.email}
      />
      <div className="mb-6 flex flex-wrap gap-3">
        <Link href="/staff" className="button-secondary px-4">Staff home</Link>
        <Link href="/staff/reports" className="button-secondary px-4">Work reports</Link>
      </div>

      {isManager && (
        <details className="card-outline mb-8 p-6">
          <summary className="cursor-pointer font-display text-xl">Assign new task</summary>
          {staffResult.data && staffResult.data.length > 0 ? (
            <form action={createStaffTask} className="mt-6 grid gap-5 md:grid-cols-2">
              <label className="md:col-span-2 text-sm text-silver/70">
                Task title
                <input className="mt-2 w-full border border-white/10 bg-midnight px-4 py-3 text-pearl" name="title" required maxLength={200} />
              </label>
              <label className="md:col-span-2 text-sm text-silver/70">
                Instructions
                <textarea className="mt-2 min-h-32 w-full resize-y border border-white/10 bg-midnight px-4 py-3 text-pearl" name="description" required maxLength={4000} />
              </label>
              <label className="text-sm text-silver/70">
                Assign to
                <select className="mt-2 w-full border border-white/10 bg-midnight px-4 py-3 text-pearl" name="assignedTo" required defaultValue="">
                  <option value="" disabled>Select staff member</option>
                  {staffResult.data.map((staff) => (
                    <option key={staff.user_id} value={staff.user_id}>{staff.display_name} — {staff.role.replaceAll("_", " ")}</option>
                  ))}
                </select>
              </label>
              <label className="text-sm text-silver/70">
                Priority
                <select className="mt-2 w-full border border-white/10 bg-midnight px-4 py-3 text-pearl" name="priority" defaultValue="normal">
                  <option value="low">Low</option>
                  <option value="normal">Normal</option>
                  <option value="high">High</option>
                  <option value="urgent">Urgent</option>
                </select>
              </label>
              <label className="text-sm text-silver/70">
                Deadline
                <input className="mt-2 w-full border border-white/10 bg-midnight px-4 py-3 text-pearl" name="dueAt" type="datetime-local" />
              </label>
              <div className="flex items-end">
                <button type="submit" className="button-primary min-h-12 px-5">Assign task</button>
              </div>
            </form>
          ) : (
            <p className="mt-5 text-sm text-silver/60">No active staff members are available for assignment.</p>
          )}
        </details>
      )}

      {tasks.length === 0 ? (
        <div className="card-outline p-8 text-sm text-silver/60">No tasks are currently assigned.</div>
      ) : (
        <div className="grid gap-5">
          {tasks.map((task) => {
            const taskSubmissions = submissions.filter((submission) => submission.task_id === task.id);
            const ownTask = task.assigned_to === portal.userId;
            return (
              <article key={task.id} className="card-outline p-6">
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div className="max-w-3xl">
                    <p className="eyebrow">{task.priority} priority</p>
                    <h2 className="mt-3 font-display text-2xl">{task.title}</h2>
                    <p className="mt-3 whitespace-pre-wrap text-sm leading-6 text-silver/65">{task.description}</p>
                  </div>
                  <span className="border border-signal/20 bg-signal/5 px-3 py-1.5 text-xs text-signal">{task.status.replaceAll("_", " ")}</span>
                </div>
                {task.due_at && (
                  <p className="mt-4 text-xs text-silver/50">Deadline: {new Date(task.due_at).toLocaleString()}</p>
                )}

                {ownTask && task.status === "assigned" && (
                  <form action={startStaffTask} className="mt-6">
                    <input type="hidden" name="taskId" value={task.id} />
                    <button type="submit" className="button-primary min-h-11 px-5">Start task</button>
                  </form>
                )}

                {ownTask && (task.status === "in_progress" || task.status === "revision_required") && (
                  <form action={submitStaffTask} className="mt-6 grid gap-4 border-t rule pt-6">
                    <input type="hidden" name="taskId" value={task.id} />
                    <label className="text-sm text-silver/70">
                      Submission summary
                      <textarea className="mt-2 min-h-28 w-full resize-y border border-white/10 bg-midnight px-4 py-3 text-pearl" name="summary" required maxLength={4000} />
                    </label>
                    <label className="text-sm text-silver/70">
                      Deliverable link <span className="text-silver/45">(optional)</span>
                      <input className="mt-2 w-full border border-white/10 bg-midnight px-4 py-3 text-pearl" name="deliverableUrl" type="url" maxLength={2000} placeholder="https://" />
                    </label>
                    <button type="submit" className="button-primary min-h-11 w-fit px-5">Submit for review</button>
                  </form>
                )}

                {taskSubmissions.length > 0 && (
                  <div className="mt-6 border-t rule pt-6">
                    <p className="eyebrow">Submission history</p>
                    <div className="mt-4 grid gap-3">
                      {taskSubmissions.map((submission) => (
                        <div key={submission.id} className="border border-white/8 bg-white/2 p-4">
                          <div className="flex flex-wrap justify-between gap-3">
                            <span className="text-xs text-signal">{submission.status.replaceAll("_", " ")}</span>
                            <span className="text-xs text-silver/45">{new Date(submission.created_at).toLocaleString()}</span>
                          </div>
                          <p className="mt-3 whitespace-pre-wrap text-sm leading-6 text-silver/65">{submission.summary}</p>
                          {submission.deliverable_url && (
                            <a className="mt-3 inline-block text-sm text-signal underline" href={submission.deliverable_url} target="_blank" rel="noreferrer">Open deliverable</a>
                          )}
                          {submission.review_note && <p className="mt-3 border-l border-signal/30 pl-3 text-sm text-silver/55">Review: {submission.review_note}</p>}

                          {isManager && submission.status === "submitted" && (
                            <form action={reviewStaffTask} className="mt-5 grid gap-3 border-t rule pt-4 md:grid-cols-[180px_1fr_auto] md:items-end">
                              <input type="hidden" name="submissionId" value={submission.id} />
                              <label className="text-xs text-silver/60">
                                Decision
                                <select className="mt-2 w-full border border-white/10 bg-midnight px-3 py-2.5 text-sm text-pearl" name="decision" defaultValue="approved">
                                  <option value="approved">Approve and complete</option>
                                  <option value="revision_required">Request revision</option>
                                </select>
                              </label>
                              <label className="text-xs text-silver/60">
                                Review note
                                <input className="mt-2 w-full border border-white/10 bg-midnight px-3 py-2.5 text-sm text-pearl" name="reviewNote" maxLength={4000} />
                              </label>
                              <button type="submit" className="button-secondary min-h-11 px-4">Save review</button>
                            </form>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
