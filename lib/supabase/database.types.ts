import type { StaffRole } from "@/lib/authz/roles";

type Table<Row, Insert, Update> = {
  Row: Row;
  Insert: Insert;
  Update: Update;
  Relationships: [];
};

type PortfolioItemRow = {
  id: string;
  slug: string;
  title: string;
  summary: string;
  body: string;
  kind: "concept" | "prototype" | "delivered";
  image_path: string | null;
  status: "draft" | "published";
  publication_approved: boolean;
  permission_verified: boolean;
  published_at: string | null;
  created_at: string;
  updated_at: string;
};

type CaseStudyRow = {
  id: string;
  portfolio_item_id: string | null;
  slug: string;
  title: string;
  summary: string;
  challenge: string;
  approach: string;
  outcome: string | null;
  basis: "concept" | "prototype" | "delivered";
  status: "draft" | "published";
  publication_approved: boolean;
  permission_verified: boolean;
  published_at: string | null;
  created_at: string;
  updated_at: string;
};

type LabProjectRow = {
  id: string;
  slug: string;
  title: string;
  summary: string;
  body: string;
  stage: "question" | "experiment" | "prototype";
  image_path: string | null;
  status: "draft" | "published";
  publication_approved: boolean;
  published_at: string | null;
  created_at: string;
  updated_at: string;
};

type JobOpeningRow = {
  id: string;
  slug: string;
  title: string;
  department: string | null;
  location: string | null;
  employment_type: "full_time" | "part_time" | "contract" | "internship";
  description: string;
  status: "draft" | "open" | "closed";
  closes_at: string | null;
  published_at: string | null;
  created_at: string;
  updated_at: string;
};

type ApplicationRow = {
  id: string;
  reference_code: string;
  idempotency_key: string;
  opening_id: string | null;
  name: string;
  email: string;
  area_of_interest: string;
  message: string;
  cv_path: string | null;
  cv_scan_status: "not_provided" | "pending" | "clean" | "rejected";
  status: "received" | "reviewing" | "interview" | "offer" | "rejected" | "withdrawn";
  created_at: string;
  updated_at: string;
};

type ApplicationEventRow = {
  id: string;
  application_id: string;
  actor_id: string | null;
  event_type: "submitted" | "status_changed" | "cv_reviewed" | "note_added";
  from_value: string | null;
  to_value: string | null;
  created_at: string;
};

type InterviewNoteRow = {
  id: string;
  application_id: string;
  author_id: string;
  body: string;
  created_at: string;
};

type PortalAccessRequestRow = {
  id: string;
  user_id: string;
  email: string;
  request_type: "client" | "staff";
  organization_name: string | null;
  status: "pending" | "approved" | "rejected";
  reviewed_by: string | null;
  reviewed_at: string | null;
  review_note: string | null;
  created_at: string;
};

type StaffTaskRow = {
  id: string;
  title: string;
  description: string;
  assigned_to: string;
  created_by: string;
  priority: "low" | "normal" | "high" | "urgent";
  status: "assigned" | "in_progress" | "submitted" | "revision_required" | "completed" | "cancelled";
  due_at: string | null;
  created_at: string;
  updated_at: string;
};

type TaskSubmissionRow = {
  id: string;
  task_id: string;
  submitted_by: string;
  summary: string;
  deliverable_url: string | null;
  status: "submitted" | "approved" | "revision_required";
  review_note: string | null;
  reviewed_by: string | null;
  reviewed_at: string | null;
  created_at: string;
};

type WorkReportRow = {
  id: string;
  author_id: string;
  period_start: string;
  period_end: string;
  summary: string;
  achievements: string;
  blockers: string;
  next_steps: string;
  status: "submitted" | "approved" | "revision_required";
  review_note: string | null;
  reviewed_by: string | null;
  reviewed_at: string | null;
  created_at: string;
  updated_at: string;
};

type ProjectRow = {
  id: string;
  client_id: string;
  name: string;
  summary: string;
  status: "planning" | "active" | "on_hold" | "completed" | "cancelled";
  start_at: string | null;
  end_at: string | null;
  created_at: string;
  updated_at: string;
};

type ProjectMemberRow = {
  project_id: string;
  user_id: string;
  role: "member" | "project_manager";
  status: "active" | "revoked";
  created_at: string;
};

type ProjectMilestoneRow = {
  id: string;
  project_id: string;
  title: string;
  description: string;
  due_at: string | null;
  status: "planned" | "in_progress" | "completed";
  created_at: string;
  updated_at: string;
};

type ProjectUpdateRow = {
  id: string;
  project_id: string;
  author_id: string;
  title: string;
  body: string;
  created_at: string;
};

type ProjectFeedbackRow = {
  id: string;
  project_id: string;
  author_id: string;
  body: string;
  status: "open" | "resolved";
  created_at: string;
  resolved_at: string | null;
};

type StoredFileRow = {
  id: string;
  project_id: string;
  uploaded_by: string;
  name: string;
  object_path: string;
  mime_type: string;
  size_bytes: number;
  status: "active" | "removed";
  created_at: string;
};

type AssessmentRow = {
  id: string;
  reference_code: string;
  idempotency_key: string;
  schema_version: string;
  answers: Json;
  score: Json;
  consent_confirmed: boolean;
  created_at: string;
};

export type Database = {
  public: {
    Tables: {
      profiles: {
        Row: {
          user_id: string;
          display_name: string | null;
          status: "active" | "suspended";
          position: string | null;
          department: string | null;
          phone: string | null;
          bio: string | null;
          avatar_path: string | null;
          joined_at: string | null;
          created_at: string;
        };
        Insert: {
          user_id: string;
          display_name?: string | null;
          status?: "active" | "suspended";
          position?: string | null;
          department?: string | null;
          phone?: string | null;
          bio?: string | null;
          avatar_path?: string | null;
          joined_at?: string | null;
          created_at?: string;
        };
        Update: {
          user_id?: string;
          display_name?: string | null;
          status?: "active" | "suspended";
          position?: string | null;
          department?: string | null;
          phone?: string | null;
          bio?: string | null;
          avatar_path?: string | null;
          joined_at?: string | null;
          created_at?: string;
        };
        Relationships: [];
      };
      user_roles: {
        Row: {
          user_id: string;
          role: StaffRole;
          active: boolean;
          assigned_by: string | null;
          assigned_at: string;
          revoked_by: string | null;
          revoked_at: string | null;
        };
        Insert: {
          user_id: string;
          role: StaffRole;
          active?: boolean;
          assigned_by?: string | null;
          assigned_at?: string;
          revoked_by?: string | null;
          revoked_at?: string | null;
        };
        Update: {
          user_id?: string;
          role?: StaffRole;
          active?: boolean;
          assigned_by?: string | null;
          assigned_at?: string;
          revoked_by?: string | null;
          revoked_at?: string | null;
        };
        Relationships: [];
      };
      clients: {
        Row: {
          id: string;
          name: string;
          status: "active" | "inactive";
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          name: string;
          status?: "active" | "inactive";
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          name?: string;
          status?: "active" | "inactive";
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      client_memberships: {
        Row: {
          client_id: string;
          user_id: string;
          status: "invited" | "active" | "revoked";
          invited_by: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          client_id: string;
          user_id: string;
          status?: "invited" | "active" | "revoked";
          invited_by?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          client_id?: string;
          user_id?: string;
          status?: "invited" | "active" | "revoked";
          invited_by?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      inquiries: {
        Row: {
          id: string;
          reference_code: string;
          idempotency_key: string;
          name: string;
          email: string;
          organization: string | null;
          interest: string;
          message: string;
          status: "new" | "qualified" | "in_progress" | "won" | "lost" | "spam";
          assigned_to: string | null;
          source: string;
          created_at: string;
          updated_at: string;
          closed_at: string | null;
        };
        Insert: {
          id?: string;
          reference_code: string;
          idempotency_key: string;
          name: string;
          email: string;
          organization?: string | null;
          interest: string;
          message: string;
          status?: "new" | "qualified" | "in_progress" | "won" | "lost" | "spam";
          assigned_to?: string | null;
          source?: string;
          created_at?: string;
          updated_at?: string;
          closed_at?: string | null;
        };
        Update: {
          id?: string;
          reference_code?: string;
          idempotency_key?: string;
          name?: string;
          email?: string;
          organization?: string | null;
          interest?: string;
          message?: string;
          status?: "new" | "qualified" | "in_progress" | "won" | "lost" | "spam";
          assigned_to?: string | null;
          source?: string;
          created_at?: string;
          updated_at?: string;
          closed_at?: string | null;
        };
        Relationships: [];
      };
      inquiry_notes: {
        Row: {
          id: string;
          inquiry_id: string;
          author_id: string;
          body: string;
          created_at: string;
        };
        Insert: {
          id?: string;
          inquiry_id: string;
          author_id: string;
          body: string;
          created_at?: string;
        };
        Update: {
          id?: string;
          inquiry_id?: string;
          author_id?: string;
          body?: string;
          created_at?: string;
        };
        Relationships: [];
      };
      inquiry_follow_ups: {
        Row: {
          id: string;
          inquiry_id: string;
          owner_id: string;
          due_at: string;
          status: "open" | "done" | "cancelled";
          summary: string;
          completed_at: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          inquiry_id: string;
          owner_id: string;
          due_at: string;
          status?: "open" | "done" | "cancelled";
          summary: string;
          completed_at?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          inquiry_id?: string;
          owner_id?: string;
          due_at?: string;
          status?: "open" | "done" | "cancelled";
          summary?: string;
          completed_at?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      notification_outbox: {
        Row: {
          id: string;
          inquiry_id: string;
          event_type: "inquiry.received";
          status: "pending" | "sending" | "sent" | "failed";
          attempt_count: number;
          last_attempt_at: string | null;
          sent_at: string | null;
          last_error_code: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          inquiry_id: string;
          event_type?: "inquiry.received";
          status?: "pending" | "sending" | "sent" | "failed";
          attempt_count?: number;
          last_attempt_at?: string | null;
          sent_at?: string | null;
          last_error_code?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          inquiry_id?: string;
          event_type?: "inquiry.received";
          status?: "pending" | "sending" | "sent" | "failed";
          attempt_count?: number;
          last_attempt_at?: string | null;
          sent_at?: string | null;
          last_error_code?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      portfolio_items: Table<
        PortfolioItemRow,
        Omit<PortfolioItemRow, "id" | "published_at" | "created_at" | "updated_at"> & {
          id?: string;
          published_at?: string | null;
          created_at?: string;
          updated_at?: string;
        },
        Partial<Omit<PortfolioItemRow, "id" | "created_at">>
      >;
      case_studies: Table<
        CaseStudyRow,
        Omit<CaseStudyRow, "id" | "published_at" | "created_at" | "updated_at"> & {
          id?: string;
          published_at?: string | null;
          created_at?: string;
          updated_at?: string;
        },
        Partial<Omit<CaseStudyRow, "id" | "created_at">>
      >;
      lab_projects: Table<
        LabProjectRow,
        Omit<LabProjectRow, "id" | "published_at" | "created_at" | "updated_at"> & {
          id?: string;
          published_at?: string | null;
          created_at?: string;
          updated_at?: string;
        },
        Partial<Omit<LabProjectRow, "id" | "created_at">>
      >;
      job_openings: Table<
        JobOpeningRow,
        Omit<JobOpeningRow, "id" | "published_at" | "created_at" | "updated_at"> & {
          id?: string;
          published_at?: string | null;
          created_at?: string;
          updated_at?: string;
        },
        Partial<Omit<JobOpeningRow, "id" | "created_at">>
      >;
      applications: Table<
        ApplicationRow,
        Omit<ApplicationRow, "id" | "reference_code" | "status" | "cv_scan_status" | "created_at" | "updated_at"> & {
          id?: string;
          reference_code: string;
          status?: ApplicationRow["status"];
          cv_scan_status?: ApplicationRow["cv_scan_status"];
          created_at?: string;
          updated_at?: string;
        },
        Partial<Pick<ApplicationRow, "status" | "cv_scan_status" | "updated_at">>
      >;
      application_events: Table<
        ApplicationEventRow,
        Omit<ApplicationEventRow, "id" | "created_at"> & { id?: string; created_at?: string },
        never
      >;
      interview_notes: Table<
        InterviewNoteRow,
        Omit<InterviewNoteRow, "id" | "created_at"> & { id?: string; created_at?: string },
        never
      >;
      portal_access_requests: Table<PortalAccessRequestRow, never, never>;
      staff_tasks: Table<
        StaffTaskRow,
        Omit<StaffTaskRow, "id" | "created_at" | "updated_at"> & {
          id?: string;
          created_at?: string;
          updated_at?: string;
        },
        Partial<Omit<StaffTaskRow, "id" | "created_at">>
      >;
      task_submissions: Table<
        TaskSubmissionRow,
        Omit<TaskSubmissionRow, "id" | "created_at" | "reviewed_by" | "reviewed_at"> & {
          id?: string;
          reviewed_by?: string | null;
          reviewed_at?: string | null;
          created_at?: string;
        },
        Partial<Omit<TaskSubmissionRow, "id" | "created_at">>
      >;
      work_reports: Table<
        WorkReportRow,
        Omit<WorkReportRow, "id" | "reviewed_by" | "reviewed_at" | "created_at" | "updated_at"> & {
          id?: string;
          reviewed_by?: string | null;
          reviewed_at?: string | null;
          created_at?: string;
          updated_at?: string;
        },
        Partial<Omit<WorkReportRow, "id" | "created_at">>
      >;
      projects: Table<ProjectRow, Omit<ProjectRow, "id" | "created_at" | "updated_at"> & { id?: string; created_at?: string; updated_at?: string }, Partial<Omit<ProjectRow, "id" | "created_at">>>;
      project_members: Table<ProjectMemberRow, ProjectMemberRow, Partial<ProjectMemberRow>>;
      project_milestones: Table<ProjectMilestoneRow, Omit<ProjectMilestoneRow, "id" | "created_at" | "updated_at"> & { id?: string; created_at?: string; updated_at?: string }, Partial<Omit<ProjectMilestoneRow, "id" | "created_at">>>;
      project_updates: Table<ProjectUpdateRow, Omit<ProjectUpdateRow, "id" | "created_at"> & { id?: string; created_at?: string }, never>;
      project_feedback: Table<ProjectFeedbackRow, Omit<ProjectFeedbackRow, "id" | "created_at" | "resolved_at"> & { id?: string; created_at?: string; resolved_at?: string | null }, Partial<Omit<ProjectFeedbackRow, "id" | "created_at">>>;
      stored_files: Table<StoredFileRow, Omit<StoredFileRow, "id" | "created_at"> & { id?: string; created_at?: string }, Partial<Omit<StoredFileRow, "id" | "created_at">>>;
      assessments: Table<AssessmentRow, Omit<AssessmentRow, "id" | "created_at"> & { id?: string; created_at?: string }, never>;
      audit_events: {
        Row: {
          id: string;
          actor_id: string | null;
          action: string;
          entity_type: string;
          entity_id: string | null;
          request_id: string | null;
          changes: Json | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          actor_id?: string | null;
          action: string;
          entity_type: string;
          entity_id?: string | null;
          request_id?: string | null;
          changes?: Json | null;
          created_at?: string;
        };
        Update: {
          id?: string;
          actor_id?: string | null;
          action?: string;
          entity_type?: string;
          entity_id?: string | null;
          request_id?: string | null;
          changes?: Json | null;
          created_at?: string;
        };
        Relationships: [];
      };
    };
    Views: Record<string, never>;
    Functions: {
      is_active_user: {
        Args: Record<PropertyKey, never>;
        Returns: boolean;
      };
      has_staff_role: {
        Args: { required_roles: StaffRole[] };
        Returns: boolean;
      };
      is_assignable_staff: {
        Args: { target_user_id: string };
        Returns: boolean;
      };
      list_assignable_staff: {
        Args: Record<PropertyKey, never>;
        Returns: { user_id: string; display_name: string; role: string }[];
      };
      submit_website_inquiry: {
        Args: {
          p_idempotency_key: string;
          p_name: string;
          p_email: string;
          p_organization: string | null;
          p_interest: string;
          p_message: string;
        };
        Returns: { inquiry_id: string; reference_code: string; inserted: boolean }[];
      };
      claim_inquiry_notification: {
        Args: { p_outbox_id: string };
        Returns: { outbox_id: string; inquiry_id: string }[];
      };
      complete_inquiry_notification: {
        Args: { p_outbox_id: string; p_sent: boolean; p_error_code?: string | null };
        Returns: boolean;
      };
      update_inquiry_status: {
        Args: { p_inquiry_id: string; p_status: "new" | "qualified" | "in_progress" | "won" | "lost" | "spam" };
        Returns: undefined;
      };
      submit_career_application: {
        Args: {
          p_idempotency_key: string;
          p_opening_id: string | null;
          p_name: string;
          p_email: string;
          p_area_of_interest: string;
          p_message: string;
          p_cv_path: string | null;
        };
        Returns: { application_id: string; reference_code: string; inserted: boolean }[];
      };
      submit_portal_access_request: {
        Args: { p_request_type: string; p_organization_name?: string | null };
        Returns: { request_id: string; created: boolean }[];
      };
      review_staff_access_request: {
        Args: { p_request_id: string; p_role: string; p_review_note?: string | null };
        Returns: undefined;
      };
      review_client_access_request: {
        Args: { p_request_id: string; p_client_id?: string | null; p_review_note?: string | null };
        Returns: string;
      };
      reject_portal_access_request: {
        Args: { p_request_id: string; p_review_note?: string | null };
        Returns: undefined;
      };
      create_staff_task: {
        Args: {
          p_title: string;
          p_description: string;
          p_assigned_to: string;
          p_priority: "low" | "normal" | "high" | "urgent";
          p_due_at?: string | null;
        };
        Returns: string;
      };
      start_staff_task: {
        Args: { p_task_id: string };
        Returns: undefined;
      };
      submit_staff_task: {
        Args: { p_task_id: string; p_summary: string; p_deliverable_url?: string | null };
        Returns: string;
      };
      review_staff_task: {
        Args: { p_submission_id: string; p_decision: "approved" | "revision_required"; p_review_note?: string | null };
        Returns: undefined;
      };
      submit_work_report: {
        Args: {
          p_period_start: string;
          p_period_end: string;
          p_summary: string;
          p_achievements: string;
          p_blockers: string;
          p_next_steps: string;
        };
        Returns: string;
      };
      review_work_report: {
        Args: { p_report_id: string; p_decision: "approved" | "revision_required"; p_review_note?: string | null };
        Returns: undefined;
      };
      update_own_staff_profile: {
        Args: { p_display_name: string; p_phone?: string | null; p_bio?: string | null };
        Returns: undefined;
      };
      update_staff_profile: {
        Args: {
          p_user_id: string;
          p_display_name: string;
          p_position: string | null;
          p_department: string | null;
          p_phone?: string | null;
          p_bio?: string | null;
        };
        Returns: undefined;
      };
      list_staff_profiles: {
        Args: Record<PropertyKey, never>;
        Returns: {
          user_id: string;
          display_name: string | null;
          position: string | null;
          department: string | null;
          phone: string | null;
          bio: string | null;
          status: "active" | "suspended";
          role: StaffRole;
          joined_at: string;
        }[];
      };
      is_project_member: {
        Args: { p_project_id: string };
        Returns: boolean;
      };
      create_project_update: {
        Args: { p_project_id: string; p_title: string; p_body: string };
        Returns: string;
      };
      submit_project_feedback: {
        Args: { p_project_id: string; p_body: string };
        Returns: string;
      };
    };
    Enums: Record<string, never>;
    CompositeTypes: Record<string, never>;
  };
};

export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];
