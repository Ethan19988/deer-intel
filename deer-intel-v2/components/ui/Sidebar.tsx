"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import AccountNavControl from "@/components/auth/AccountNavControl";
import BuckMark from "@/components/ui/BuckMark";
import {
  FOOTER_LINKS,
  isActivePath as isActive,
  LOG_SIT_LINK,
  NAV_GROUPS,
  QUICK_ADD_GROUP,
} from "@/components/ui/navConfig";

const ICON_SIZE = 18;

export default function Sidebar({ activePath }: { activePath?: string } = {}) {
  const currentPath = usePathname() ?? "/";
  const pathname = activePath ?? currentPath;

  return (
    <aside className="di-sidebar" aria-label="Primary">
      <Link href="/" className="di-camo-band di-sidebar-brand">
        <span className="di-sidebar-mark" aria-hidden="true">
          <BuckMark size={22} />
        </span>
        Deer Intel
      </Link>

      <nav className="di-sidebar-nav">
        <Link
          href={LOG_SIT_LINK.href}
          className="di-link-btn di-link-btn--primary di-sidebar-main"
        >
          {LOG_SIT_LINK.icon(ICON_SIZE)}
          Log a sit
        </Link>
        <p className="di-sidebar-heading">{QUICK_ADD_GROUP.heading}</p>
        <div className="di-sidebar-quick">
          {QUICK_ADD_GROUP.links.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              aria-label={`Add ${link.label.toLowerCase()}`}
            >
              {link.icon(16)}
              {link.label}
            </Link>
          ))}
        </div>

        {NAV_GROUPS.map((group, index) => (
          <div key={group.heading ?? `group-${index}`} className="di-sidebar-group">
            {group.heading ? (
              <p className="di-sidebar-heading">{group.heading}</p>
            ) : null}
            {group.links.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="di-sidebar-link"
                aria-current={isActive(pathname, link.href) ? "page" : undefined}
              >
                <span className="di-sidebar-icon" aria-hidden="true">
                  {link.icon(ICON_SIZE)}
                </span>
                {link.label}
              </Link>
            ))}
          </div>
        ))}

        <div className="di-sidebar-spacer" />

        <div className="di-sidebar-group">
          {FOOTER_LINKS.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="di-sidebar-link"
              aria-current={
                isActive(pathname, link.href) ? "page" : undefined
              }
            >
              <span className="di-sidebar-icon" aria-hidden="true">
                {link.icon(ICON_SIZE)}
              </span>
              {link.label}
            </Link>
          ))}
          <AccountNavControl />
        </div>
      </nav>
    </aside>
  );
}
