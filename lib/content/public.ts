import "server-only";
import { createClient } from "@/lib/supabase/server";
import { getSupabaseConfig } from "@/lib/supabase/config";

export async function getPublishedPortfolioItems() {
  if (!getSupabaseConfig()) return [];
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("portfolio_items")
    .select("id, slug, title, summary, body, kind, image_path, published_at")
    .order("published_at", { ascending: false });
  if (error) {
    console.error("Unable to load public portfolio items", { code: error.code });
    throw new Error("The portfolio is temporarily unavailable.");
  }
  return data;
}

export async function getPublishedPortfolioItem(slug: string) {
  if (!getSupabaseConfig()) return null;
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("portfolio_items")
    .select("id, slug, title, summary, body, kind, image_path, published_at")
    .eq("slug", slug)
    .maybeSingle();
  if (error) {
    console.error("Unable to load a public portfolio item", { code: error.code });
    throw new Error("The portfolio item is temporarily unavailable.");
  }
  return data;
}

export async function getPublishedCaseStudies() {
  if (!getSupabaseConfig()) return [];
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("case_studies")
    .select("id, portfolio_item_id, slug, title, summary, challenge, approach, outcome, basis, published_at")
    .order("published_at", { ascending: false });
  if (error) {
    console.error("Unable to load public case studies", { code: error.code });
    throw new Error("Case studies are temporarily unavailable.");
  }
  return data;
}

export async function getPublishedCaseStudy(slug: string) {
  if (!getSupabaseConfig()) return null;
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("case_studies")
    .select("id, portfolio_item_id, slug, title, summary, challenge, approach, outcome, basis, published_at")
    .eq("slug", slug)
    .maybeSingle();
  if (error) {
    console.error("Unable to load a public case study", { code: error.code });
    throw new Error("The case study is temporarily unavailable.");
  }
  return data;
}

export async function getPublishedLabProjects() {
  if (!getSupabaseConfig()) return [];
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("lab_projects")
    .select("id, slug, title, summary, body, stage, image_path, published_at")
    .order("published_at", { ascending: false });
  if (error) {
    console.error("Unable to load public Labs projects", { code: error.code });
    throw new Error("NUVREN Labs is temporarily unavailable.");
  }
  return data;
}

export async function getPublishedLabProject(slug: string) {
  if (!getSupabaseConfig()) return null;
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("lab_projects")
    .select("id, slug, title, summary, body, stage, image_path, published_at")
    .eq("slug", slug)
    .maybeSingle();
  if (error) {
    console.error("Unable to load a public Labs project", { code: error.code });
    throw new Error("The Labs project is temporarily unavailable.");
  }
  return data;
}

export async function getOpenJobOpenings() {
  if (!getSupabaseConfig()) return [];
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("job_openings")
    .select("id, slug, title, department, location, employment_type, description, closes_at, published_at")
    .order("published_at", { ascending: false });
  if (error) {
    console.error("Unable to load public job openings", { code: error.code });
    throw new Error("Job openings are temporarily unavailable.");
  }
  return data;
}
