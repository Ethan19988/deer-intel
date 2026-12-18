import type { CSSProperties } from "react";
import Link from "next/link";
import Badge from "@/components/ui/Badge";
import Card from "@/components/ui/Card";
import { MapPinIcon } from "@/components/ui/FieldIcons";
import { cleanPropertyField, propertyRegionLabel } from "@/lib/propertyFields";
import { formatPropertyCoordinate } from "@/lib/propertyLocation";
import type { Property } from "@/types/property";
import PropertyForm, { type PropertyFormValues } from "./PropertyForm";

type PropertyCardProps = {
  property: Property;
  isEditing: boolean;
  editValues: PropertyFormValues;
  onEditValuesChange: (values: PropertyFormValues) => void;
  onStartEditing: (property: Property) => void;
  onSave: () => void;
  onCancel: () => void;
  onDelete: (propertyId: string) => void;
  /** At-a-glance counts shown on the card; omitted while editing. */
  stats?: PropertyCardStats;
};

export type PropertyCardStats = {
  cameras: number;
  stands: number;
  sits: number;
  buckPhotos: number;
  /** e.g. "Oct 12", or null when nothing is logged. */
  lastSitLabel: string | null;
};

export default function PropertyCard({
  property,
  isEditing,
  editValues,
  onEditValuesChange,
  onStartEditing,
  onSave,
  onCancel,
  onDelete,
  stats,
}: PropertyCardProps) {
  return (
    <Card
      as="div"
      id={`property-${property.id}`}
      style={cardStyle}
    >
      {isEditing ? (
        <>
          <div className="di-property-card-header" style={cardHeaderStyle}>
            <div style={leadStyle}>
              <span style={iconBadgeStyle} aria-hidden="true">
                <MapPinIcon size={20} />
              </span>
              <div>
                <p style={cardEyebrowStyle}>Editing</p>
                <h3 style={cardTitleStyle}>{property.name}</h3>
              </div>
            </div>
          </div>

          <PropertyForm
            values={editValues}
            submitLabel="Save Changes"
            onChange={onEditValuesChange}
            onSubmit={onSave}
            onCancel={onCancel}
          />
        </>
      ) : (
        <>
          <Link href={`/properties/${property.id}`} style={summaryLinkStyle}>
            <span style={rowTextStyle}>
              <h3 style={nameStyle}>{property.name}</h3>
              <span style={regionStyle}>
                {[
                  propertyRegionLabel(property, ", ") || "Region not set",
                  stats?.lastSitLabel ? `Last sit ${stats.lastSitLabel}` : "No sits logged yet",
                ].join(" · ")}
              </span>
              {stats ? (
                <span style={tagRowStyle}>
                  <Badge>{countLabel(stats.stands, "stand")}</Badge>
                  <Badge>{countLabel(stats.cameras, "camera")}</Badge>
                  <Badge>{countLabel(stats.sits, "sit")}</Badge>
                  {stats.buckPhotos > 0 ? (
                    <Badge variant="success">{countLabel(stats.buckPhotos, "buck photo")}</Badge>
                  ) : null}
                </span>
              ) : null}
            </span>
            <span aria-hidden="true" style={chevronStyle}>›</span>
          </Link>

          {cleanPropertyField(property.notes) ? (
            <p style={notesStyle}>{cleanPropertyField(property.notes)}</p>
          ) : null}

          {!formatPropertyCoordinate(property) ? (
            <p style={hintStyle}>
              Set a center point (Edit) so weather and wind use one spot instead
              of an average of your pins.
            </p>
          ) : null}

          <div style={quietRowStyle}>
            <button
              type="button"
              onClick={() => onStartEditing(property)}
              style={quietButtonStyle}
            >
              Edit details
            </button>
            <button
              type="button"
              onClick={() => onDelete(property.id)}
              style={{ ...quietButtonStyle, ...dangerTextStyle }}
            >
              Delete
            </button>
          </div>
        </>
      )}
    </Card>
  );
}

function countLabel(count: number, noun: string): string {
  return `${count} ${noun}${count === 1 ? "" : "s"}`;
}

const summaryLinkStyle: CSSProperties = {
  display: "flex",
  alignItems: "center",
  justifyContent: "space-between",
  gap: "1rem",
  color: "inherit",
  textDecoration: "none",
};

const nameStyle: CSSProperties = {
  margin: 0,
  fontFamily: "var(--font-display), system-ui, sans-serif",
  fontSize: "1.6rem",
  fontWeight: 800,
  lineHeight: 1.1,
};

const regionStyle: CSSProperties = {
  color: "var(--text-muted)",
  fontSize: "0.92rem",
};

const rowTextStyle: CSSProperties = {
  display: "grid",
  gap: "0.3rem",
  minWidth: 0,
};

const tagRowStyle: CSSProperties = {
  display: "flex",
  flexWrap: "wrap",
  gap: "0.35rem",
  marginTop: "0.25rem",
};

const chevronStyle: CSSProperties = {
  color: "var(--text-muted)",
  fontSize: "1.4rem",
  lineHeight: 1,
};

const hintStyle: CSSProperties = {
  margin: "0.75rem 0 0",
  padding: "0.6rem 0.75rem",
  borderRadius: "var(--radius-sm)",
  background: "var(--accent-2-tint)",
  border: "1px solid var(--accent-2-tint-border)",
  color: "var(--text)",
  fontSize: "0.85rem",
  lineHeight: 1.45,
};

const quietRowStyle: CSSProperties = {
  display: "flex",
  gap: "1.25rem",
  marginTop: "0.35rem",
};

const quietButtonStyle: CSSProperties = {
  minHeight: "44px",
  padding: "0 0.25rem",
  border: "none",
  background: "transparent",
  color: "var(--text-muted)",
  fontSize: "0.92rem",
  fontWeight: 700,
  cursor: "pointer",
};

const dangerTextStyle: CSSProperties = {
  color: "var(--danger-text, #b3261e)",
};

const cardStyle: CSSProperties = {
};

const cardHeaderStyle: CSSProperties = {
  display: "flex",
  alignItems: "flex-start",
  justifyContent: "space-between",
  gap: "1rem",
};

const leadStyle: CSSProperties = {
  display: "flex",
  alignItems: "center",
  gap: "0.7rem",
  minWidth: 0,
};

const iconBadgeStyle: CSSProperties = {
  display: "inline-flex",
  alignItems: "center",
  justifyContent: "center",
  width: "2.5rem",
  height: "2.5rem",
  flex: "none",
  borderRadius: "12px",
  background: "var(--accent-tint)",
  border: "1px solid var(--accent-tint-border)",
  color: "var(--accent-text)",
};

const cardEyebrowStyle: CSSProperties = {
  margin: 0,
  color: "var(--accent-text)",
  fontSize: "0.72rem",
  fontWeight: 800,
  letterSpacing: "0.04em",
  textTransform: "uppercase",
};

const cardTitleStyle: CSSProperties = {
  margin: "0.2rem 0 0",
  fontSize: "1.35rem",
  lineHeight: 1.25,
};

const notesStyle: CSSProperties = {
  margin: "0.75rem 0 0",
  color: "var(--text-muted)",
  lineHeight: 1.6,
};
