import Link from "next/link";

export function Logo({ href = "/" }: { href?: string }) {
  return (
    <Link href={href} className="group inline-flex items-center gap-2.5">
      <span className="grid h-8 w-8 place-items-center rounded-md bg-neutral-950 text-white dark:bg-neutral-100 dark:text-neutral-950">
        <svg
          viewBox="0 0 24 24"
          className="h-4.5 w-4.5"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.4"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden
        >
          <path d="M12 3v12" />
          <path d="m7 10 5 5 5-5" />
          <path d="M5 21h14" />
        </svg>
      </span>
      <span className="text-[17px] font-bold uppercase tracking-tight text-neutral-950 dark:text-neutral-50">
        dropzero
      </span>
    </Link>
  );
}
