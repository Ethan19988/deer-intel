import type { ReactNode } from "react";
import Link from "next/link";

type PanelProps = {
  id?: string;
  title: string;
  /** Shown in a chip beside the title. */
  count?: number;
  /** A short note on the right when there is no link. */
  note?: string;
  more?: { href: string; label: string };
  /** "rows": a divided list. "stack": blocks with their own padding. */
  layout?: "rows" | "stack";
  children: ReactNode;
};

// A titled box: dark title bar with the count and a link, a thin blaze line,
// then the list. Every list in the app sits in one, so pages read the same.
export default function Panel({
  id,
  title,
  count,
  note,
  more,
  layout = "stack",
  children,
}: PanelProps) {
  return (
    <section id={id} className="di-panel">
      <div className="di-panel-head">
        <h2 className="di-panel-title">
          {title}
          {count !== undefined ? (
            <span className="di-panel-count" data-empty={count === 0 || undefined}>
              {count}
            </span>
          ) : null}
        </h2>
        {more ? (
          <Link href={more.href} className="di-panel-more">
            {more.label} <span aria-hidden="true">›</span>
          </Link>
        ) : note ? (
          <span className="di-panel-note">{note}</span>
        ) : null}
      </div>
      <div className={`di-panel-${layout}`}>{children}</div>
    </section>
  );
}
