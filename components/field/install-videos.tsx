"use client";

import { useRef, useState } from "react";
import { createPortal } from "react-dom";
import { useRouter } from "next/navigation";
import { Loader2, Play, Trash2, Video, X } from "lucide-react";

export interface InstallVideo {
  id: string;
  note: string | null;
  by: string | null;
  createdAt: string;
  sizeBytes: number;
}

const when = (iso: string) => new Date(iso).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });

/** Full-screen player for one video. */
function Player({ video, onClose }: { video: InstallVideo; onClose: () => void }) {
  if (typeof document === "undefined") return null;
  return createPortal(
    <div className="fixed inset-0 z-[100] flex flex-col bg-black" role="dialog" aria-modal="true" aria-label="Install video">
      <div className="flex items-center justify-between gap-2 p-3 pt-[max(0.75rem,env(safe-area-inset-top))] text-white">
        <p className="min-w-0 truncate text-sm">
          {video.note || "Install walkthrough"}
          <span className="text-white/70"> · {video.by ? `${video.by}, ` : ""}{when(video.createdAt)}</span>
        </p>
        <button type="button" onClick={onClose} aria-label="Close video" className="flex size-11 items-center justify-center rounded-full bg-white/20">
          <X className="size-6" />
        </button>
      </div>
      <video src={`/api/file/video?id=${video.id}`} controls autoPlay playsInline className="min-h-0 w-full flex-1 bg-black object-contain" />
    </div>,
    document.body,
  );
}

/** "Watch last install video" list, newest first. */
export function InstallVideoList({
  videos,
  canDelete = false,
  compact = false,
}: {
  videos: InstallVideo[];
  canDelete?: boolean;
  compact?: boolean;
}) {
  const [playing, setPlaying] = useState<InstallVideo | null>(null);
  const [gone, setGone] = useState<Set<string>>(new Set());
  const list = videos.filter((v) => !gone.has(v.id));
  if (!list.length) return null;
  const shown = compact ? list.slice(0, 1) : list;

  const remove = async (v: InstallVideo) => {
    if (!confirm("Delete this video? This can't be undone.")) return;
    const res = await fetch(`/api/file/video?id=${v.id}`, { method: "DELETE" });
    if (res.ok) setGone((s) => new Set(s).add(v.id));
    else alert("Couldn't delete that video.");
  };

  return (
    <>
      <ul className="flex flex-col gap-2">
        {shown.map((v, i) => (
          <li key={v.id} className="flex items-center gap-2">
            <button type="button" onClick={() => setPlaying(v)}
              className={`flex min-h-12 flex-1 items-center gap-3 rounded-xl px-3 py-2 text-left ${i === 0 ? "bg-primary text-primary-foreground" : "border border-border bg-card"}`}>
              <span className={`flex size-9 shrink-0 items-center justify-center rounded-full ${i === 0 ? "bg-white/20" : "bg-primary/10 text-primary"}`}>
                <Play className="size-4" />
              </span>
              <span className="min-w-0">
                <span className="block truncate text-sm font-semibold">
                  {i === 0 ? "Watch last install video" : v.note || "Install video"}
                </span>
                <span className={`block truncate text-xs ${i === 0 ? "opacity-85" : "text-muted-foreground"}`}>
                  {[v.by, when(v.createdAt), i === 0 ? v.note : null].filter(Boolean).join(" · ")}
                </span>
              </span>
            </button>
            {canDelete && (
              <button type="button" onClick={() => remove(v)} aria-label="Delete video" className="flex size-11 items-center justify-center rounded-lg text-muted-foreground hover:text-destructive">
                <Trash2 className="size-4" />
              </button>
            )}
          </li>
        ))}
        {compact && list.length > 1 && <li className="text-xs text-muted-foreground">+ {list.length - 1} older video{list.length > 2 ? "s" : ""} on the Photos tab</li>}
      </ul>
      {playing && <Player video={playing} onClose={() => setPlaying(null)} />}
    </>
  );
}

/** Record or pick a walkthrough video; uploads straight to storage with a progress bar. */
export function VideoCapture({ jobId, maxMb }: { jobId: string; maxMb: number }) {
  const router = useRouter();
  const recordRef = useRef<HTMLInputElement>(null);
  const pickRef = useRef<HTMLInputElement>(null);
  const [file, setFile] = useState<File | null>(null);
  const [note, setNote] = useState("");
  const [progress, setProgress] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState(false);

  const choose = (f: File | null | undefined) => {
    setError(null);
    setDone(false);
    if (!f) return;
    if (f.size > maxMb * 1024 * 1024) {
      setError(`That video is ${Math.round(f.size / 1024 / 1024)} MB. Keep it under ${maxMb} MB (about a minute), or record two shorter ones.`);
      return;
    }
    setFile(f);
  };

  const upload = async () => {
    if (!file) return;
    setError(null);
    setProgress(0);
    try {
      const type = file.type || "video/mp4";
      const start = await fetch("/api/field/video", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ action: "start", jobId, size: file.size, type, name: file.name }),
      }).then((r) => r.json());
      if (!start.ok) throw new Error(start.error || "Couldn't start the upload.");

      const base = process.env.NEXT_PUBLIC_SUPABASE_URL!.replace(/\/$/, "");
      const url = `${base}/storage/v1/object/upload/sign/videos/${start.path}?token=${encodeURIComponent(start.token)}`;
      await new Promise<void>((resolve, reject) => {
        const xhr = new XMLHttpRequest();
        xhr.open("PUT", url);
        xhr.setRequestHeader("apikey", process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? "");
        xhr.setRequestHeader("x-upsert", "false");
        xhr.upload.onprogress = (e) => e.lengthComputable && setProgress(Math.round((e.loaded / e.total) * 100));
        xhr.onload = () => (xhr.status >= 200 && xhr.status < 300 ? resolve() : reject(new Error(`Upload failed (${xhr.status}).`)));
        xhr.onerror = () => reject(new Error("Upload failed. Check your signal and try again."));
        const form = new FormData();
        form.append("cacheControl", "31536000");
        form.append("", new Blob([file], { type }), file.name);
        xhr.send(form);
      });

      const finish = await fetch("/api/field/video", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ action: "finish", jobId, path: start.path, size: file.size, type, note }),
      }).then((r) => r.json());
      if (!finish.ok) throw new Error(finish.error || "Couldn't save the video.");
      setDone(true);
      setFile(null);
      setNote("");
      router.refresh();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Upload failed.");
    } finally {
      setProgress(null);
    }
  };

  return (
    <div className="flex flex-col gap-2">
      <input ref={recordRef} type="file" accept="video/*" capture="environment" className="sr-only" onChange={(e) => { choose(e.target.files?.[0]); e.target.value = ""; }} />
      <input ref={pickRef} type="file" accept="video/*" className="sr-only" onChange={(e) => { choose(e.target.files?.[0]); e.target.value = ""; }} />
      {!file ? (
        <div className="flex flex-wrap gap-2">
          <button type="button" onClick={() => recordRef.current?.click()}
            className="flex min-h-11 items-center gap-2 rounded-lg border border-border bg-card px-4 text-sm font-semibold active:bg-accent">
            <Video className="size-4 text-primary" /> Record walkthrough
          </button>
          <button type="button" onClick={() => pickRef.current?.click()}
            className="flex min-h-11 items-center gap-2 rounded-lg border border-border bg-card px-4 text-sm font-semibold active:bg-accent">
            Choose video
          </button>
        </div>
      ) : (
        <div className="flex flex-col gap-2 rounded-xl border border-border bg-card p-3">
          <p className="text-sm font-medium">{file.name} · {Math.round(file.size / 1024 / 1024)} MB</p>
          <input value={note} onChange={(e) => setNote(e.target.value)} maxLength={300}
            placeholder="What's in it? e.g. power at garage, red ties = roofline"
            className="h-11 w-full rounded-md border border-input bg-background px-2 text-base" />
          {progress !== null ? (
            <div className="flex items-center gap-2">
              <div className="h-2 flex-1 overflow-hidden rounded-full bg-muted">
                <div className="h-full bg-primary transition-all" style={{ width: `${progress}%` }} />
              </div>
              <span className="w-10 text-right text-xs tabular-nums">{progress}%</span>
            </div>
          ) : (
            <div className="grid grid-cols-[auto_1fr] gap-2">
              <button type="button" onClick={() => setFile(null)} className="h-11 rounded-lg border border-border px-4 text-sm font-semibold">Cancel</button>
              <button type="button" onClick={upload} className="flex h-11 items-center justify-center gap-2 rounded-lg bg-primary text-sm font-semibold text-primary-foreground">
                <Video className="size-4" /> Upload video
              </button>
            </div>
          )}
          {progress !== null && <p className="text-xs text-muted-foreground"><Loader2 className="mr-1 inline size-3 animate-spin" />Keep this screen open until it finishes.</p>}
        </div>
      )}
      {done && <p className="text-sm font-medium text-emerald-600">Video saved to this customer.</p>}
      {error && <p className="text-sm text-destructive">{error}</p>}
      <p className="text-xs text-muted-foreground">
        Walk it start to finish: where power starts, how runs go up each peak, where they split, and the zip-tie colors. Up to about 1 minute.
      </p>
    </div>
  );
}
