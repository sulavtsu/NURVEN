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

export type Database = {
  public: {
    Tables: {
      profiles: {
        Row: {
          user_id: string;
          display_name: string | null;
          status: "active" | "suspended";
          created_at: string;
        };
        Insert: {
          user_id: string;
          display_name?: string | null;
          status?: "active" | "suspended";
          created_at?: string;
        };
        Update: {
          user_id?: string;
          display_name?: string | null;
          status?: "active" | "suspended";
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
