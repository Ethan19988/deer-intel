import type { ReactNode } from "react";
import Link from "next/link";

type StatTone = "blaze" | "green" | "warning" | "neutral";

type StatCardProps = {
  label: string;
  value: number | string;
  detail?: string;
  /** Optional line-icon at the right of the label. */
  icon?: ReactNode;
  /** Color of the bar across the top and the icon. Defaults to blaze. */
  tone?: StatTone;
  /** Makes the whole tile a link to the list behind the number. */
  href?: string;
};

// A number tile: label and icon, then the number, with the tone's color as a
// bar across the top. Put tiles in a `di-stat-row`.
export default function StatCard({
  label,
  value,
  detail,
  icon,
  tone = "blaze",
  href,
}: StatCardProps) {
  const content = (
    <>
      <span className="di-stat-label">
        {label}
        {icon ? (
          <span className="di-stat-icon" aria-hidden="true">
            {icon}
          </span>
        ) : null}
      </span>
      <span className="di-stat-value">{value}</span>
      {detail ? <span className="di-stat-detail">{detail}</span> : null}
    </>
  );

  return href ? (
    <Link href={href} className="di-stat" data-tone={tone}>
      {content}
    </Link>
  ) : (
    <div className="di-stat" data-tone={tone}>
      {content}
    </div>
  );
}
