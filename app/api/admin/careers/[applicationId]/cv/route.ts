import { NextRequest, NextResponse } from "next/server";
import { getStaffAuthorization } from "@/lib/authz/server";
import { hasAnyRole } from "@/lib/authz/roles";
import { createClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";
const hrRoles = ["super_admin", "administrator", "hr_manager"] as const;
const uuidPattern = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ applicationId: string }> },
) {
  const authorization = await getStaffAuthorization();
  if (!authorization) return NextResponse.json({ error: "Authentication is required." }, { status: 401 });
  if (!hasAnyRole(authorization.roles, hrRoles)) return NextResponse.json({ error: "Not found." }, { status: 404 });
  const { applicationId } = await params;
  if (!uuidPattern.test(applicationId)) return NextResponse.json({ error: "Not found." }, { status: 404 });

  const supabase = await createClient();
  const { data: application, error: queryError } = await supabase
    .from("applications")
    .select("cv_path")
    .eq("id", applicationId)
    .maybeSingle();
  if (queryError) {
    console.error("Unable to load application CV metadata", { code: queryError.code });
    return NextResponse.json({ error: "The CV is temporarily unavailable." }, { status: 503 });
  }
  if (!application?.cv_path) return NextResponse.json({ error: "Not found." }, { status: 404 });

  const { data: file, error: storageError } = await supabase.storage
    .from("applications")
    .download(application.cv_path);
  if (storageError || !file) {
    console.error("Unable to retrieve a private application CV", { code: storageError?.name });
    return NextResponse.json({ error: "The CV is temporarily unavailable." }, { status: 503 });
  }

  const extension = application.cv_path.endsWith(".pdf") ? "pdf" : "docx";
  return new NextResponse(file, {
    headers: {
      "Content-Type": extension === "pdf" ? "application/pdf" : "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
      "Content-Disposition": `attachment; filename="candidate-cv.${extension}"`,
      "Cache-Control": "private, no-store, max-age=0",
      "X-Content-Type-Options": "nosniff",
      "X-Robots-Tag": "noindex, nofollow",
    },
  });
}
