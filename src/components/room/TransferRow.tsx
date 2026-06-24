import type { Transfer } from "@/lib/types";
import { ProgressBar } from "../ui/ProgressBar";
import { formatBytes } from "@/lib/utils";

export function TransferRow({ t }: { t: Transfer }) {
  const progress = t.size > 0 ? t.transferred / t.size : t.status === "done" ? 1 : 0;
  const done = t.status === "done";
  const errored = t.status === "error";

  return (
    <li className="rounded-xl border border-white/10 bg-white/[0.03] p-3">
      <div className="flex items-center gap-3">
        <FileIcon direction={t.direction} done={done} errored={errored} />
        <div className="min-w-0 flex-1">
          <div className="flex items-center justify-between gap-2">
            <span className="truncate text-sm font-medium text-zinc-100">{t.name}</span>
            <span className="shrink-0 text-xs text-zinc-500">{formatBytes(t.size)}</span>
          </div>
          <div className="mt-0.5 truncate text-xs text-zinc-500">
            {t.direction === "send" ? "To" : "From"} {t.peerName}
            {" · "}
            <StatusLabel t={t} progress={progress} />
          </div>
        </div>
        {done && t.direction === "receive" && t.url && (
          <a
            href={t.url}
            download={t.name}
            className="shrink-0 rounded-lg bg-brand-500/15 px-3 py-1.5 text-xs font-medium text-brand-200 transition-colors hover:bg-brand-500/25"
          >
            Download
          </a>
        )}
      </div>
      {!done && !errored && (
        <div className="mt-2.5">
          <ProgressBar value={progress} />
        </div>
      )}
    </li>
  );
}

function StatusLabel({ t, progress }: { t: Transfer; progress: number }) {
  if (t.status === "error") return <span className="text-rose-400">Failed</span>;
  if (t.status === "done") return <span className="text-emerald-400">Complete</span>;
  if (t.status === "pending") return <span className="text-amber-400">Waiting…</span>;
  return <span className="text-brand-300">{Math.round(progress * 100)}%</span>;
}

function FileIcon({
  direction,
  done,
  errored,
}: {
  direction: "send" | "receive";
  done: boolean;
  errored: boolean;
}) {
  const color = errored
    ? "text-rose-400 bg-rose-500/10"
    : done
      ? "text-emerald-400 bg-emerald-500/10"
      : "text-brand-300 bg-brand-500/10";
  return (
    <span className={`grid h-9 w-9 shrink-0 place-items-center rounded-lg ${color}`}>
      <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
        {direction === "send" ? <path d="M12 19V5m0 0-6 6m6-6 6 6" /> : <path d="M12 5v14m0 0 6-6m-6 6-6-6" />}
      </svg>
    </span>
  );
}
