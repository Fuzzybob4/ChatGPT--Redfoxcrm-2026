import { type NextRequest, NextResponse } from "next/server";
import { getAccessibleJob, getFieldContext } from "@/lib/field";
import { MAX_VIDEO_BYTES, formatBytes, storageBlocked } from "@/lib/storage-usage";

const TYPES = ["video/mp4", "video/quicktime", "video/webm", "video/3gpp", "video/x-m4v"];

/**
 * Install walkthrough videos. Two steps so big files never pass through our
 * server: POST {action:"start"} returns a one-time signed upload URL; the
 * phone uploads straight to storage; POST {action:"finish"} records it on the
 * customer.
 */
export async function POST(request: NextRequest) {
  try {
    const body = (await request.json().catch(() => null)) as
      | { action?: string; jobId?: string; size?: number; type?: string; name?: string; path?: string; note?: string }
      | null;
    if (!body?.jobId) return NextResponse.json({ error: "Missing job." }, { status: 400 });
    const { org, employee, admin } = await getFieldContext();
    const access = await getAccessibleJob(org.orgId, employee?.id ?? null, org.role, body.jobId);
    if (!access?.job.customerId) return NextResponse.json({ error: "Job not found." }, { status: 404 });
    const { job } = access;

    if (body.action === "start") {
      const size = Number(body.size ?? 0);
      const type = String(body.type ?? "").toLowerCase() || "video/mp4";
      if (!TYPES.includes(type)) return NextResponse.json({ error: "That file isn't a video we can play back." }, { status: 400 });
      if (size > MAX_VIDEO_BYTES) {
        return NextResponse.json(
          { error: `That video is ${formatBytes(size)}. Keep walkthroughs under ${formatBytes(MAX_VIDEO_BYTES)} (about a minute), or split it into two.` },
          { status: 413 },
        );
      }
      const full = await storageBlocked(org.orgId, size);
      if (full) return NextResponse.json({ error: full }, { status: 413 });
      const ext = type === "video/quicktime" ? "mov" : type === "video/webm" ? "webm" : "mp4";
      const path = `${org.orgId}/${job.customerId}/${Date.now()}-${job.id.slice(0, 8)}.${ext}`;
      const { data, error } = await admin.storage.from("videos").createSignedUploadUrl(path);
      if (error || !data) return NextResponse.json({ error: "Couldn't start the upload." }, { status: 500 });
      return NextResponse.json({ ok: true, path, token: data.token });
    }

    if (body.action === "finish") {
      const path = String(body.path ?? "");
      if (!path.startsWith(`${org.orgId}/${job.customerId}/`)) return NextResponse.json({ error: "Bad upload." }, { status: 400 });
      // Confirm the file landed, and record its real size.
      const folder = path.slice(0, path.lastIndexOf("/"));
      const name = path.slice(path.lastIndexOf("/") + 1);
      const { data: listed } = await admin.storage.from("videos").list(folder, { search: name, limit: 1 });
      const obj = listed?.find((o) => o.name === name);
      if (!obj) return NextResponse.json({ error: "The video didn't finish uploading. Try again." }, { status: 400 });
      const { data: row, error } = await admin
        .from("customer_videos")
        .insert({
          org_id: org.orgId,
          customer_id: job.customerId,
          property_id: job.propertyId ?? null,
          job_id: job.id,
          uploaded_by: org.userId,
          uploaded_by_name: employee?.name ?? null,
          storage_path: path,
          file_size: Number((obj.metadata as any)?.size ?? body.size ?? 0),
          content_type: (obj.metadata as any)?.mimetype ?? body.type ?? null,
          note: String(body.note ?? "").trim().slice(0, 500) || null,
        })
        .select("id")
        .single();
      if (error) return NextResponse.json({ error: "Couldn't save the video." }, { status: 500 });
      return NextResponse.json({ ok: true, id: row.id });
    }
    return NextResponse.json({ error: "Unknown action." }, { status: 400 });
  } catch (error) {
    console.error("Video upload failed:", error);
    return NextResponse.json({ error: "Video upload failed." }, { status: 500 });
  }
}
