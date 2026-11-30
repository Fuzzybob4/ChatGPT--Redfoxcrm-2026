import { type NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";

/** Play a video: checks the viewer's business owns it, then hands off a short-lived link. */
export async function GET(request: NextRequest) {
  const id = request.nextUrl.searchParams.get("id");
  if (!id) return NextResponse.json({ error: "Missing video." }, { status: 400 });
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  // RLS limits this to videos in the signed-in user's business.
  const { data: video } = await supabase.from("customer_videos").select("storage_path").eq("id", id).maybeSingle();
  if (!video) return new NextResponse("Not found", { status: 404 });
  const { data } = await createAdminClient().storage.from("videos").createSignedUrl(video.storage_path, 60 * 60 * 3);
  if (!data?.signedUrl) return new NextResponse("Not found", { status: 404 });
  return NextResponse.redirect(data.signedUrl, { headers: { "Cache-Control": "private, no-store" } });
}

/** Office or the person who recorded it can delete. */
export async function DELETE(request: NextRequest) {
  const id = request.nextUrl.searchParams.get("id");
  if (!id) return NextResponse.json({ error: "Missing video." }, { status: 400 });
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { data: video } = await supabase.from("customer_videos").select("id, org_id, storage_path, uploaded_by").eq("id", id).maybeSingle();
  if (!video) return new NextResponse("Not found", { status: 404 });
  const { data: m } = await supabase.from("user_memberships").select("role").eq("org_id", video.org_id).eq("user_id", user.id).maybeSingle();
  const office = ["owner", "admin", "manager"].includes(String(m?.role ?? "").toLowerCase());
  if (!office && video.uploaded_by !== user.id) return NextResponse.json({ error: "Not allowed." }, { status: 403 });
  const admin = createAdminClient();
  await admin.storage.from("videos").remove([video.storage_path]);
  await admin.from("customer_videos").delete().eq("id", id);
  return NextResponse.json({ ok: true });
}
