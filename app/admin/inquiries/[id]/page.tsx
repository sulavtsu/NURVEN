import { notFound, redirect } from "next/navigation";

export default async function AdminInquiryRedirect({ params }: PageProps<"/admin/inquiries/[id]">) {
  const { id } = await params;
  if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(id)) notFound();
  redirect(`/staff/inquiries/${id}`);
}
