import { ImageResponse } from "next/og";

/**
 * Shared 1200x630 social card for frankx.ai/x and its drop pages.
 * Matches the hub palette: #0a0a0b base, emerald and cyan accents.
 */
export function xOg({
  eyebrow,
  title,
  subtitle,
  footer = "frankx.ai/x",
}: {
  eyebrow: string;
  title: string;
  subtitle?: string;
  footer?: string;
}) {
  const titleSize = title.length > 64 ? 46 : title.length > 40 ? 56 : 68;
  const trimmedSubtitle =
    subtitle && subtitle.length > 138 ? `${subtitle.slice(0, 135)}…` : subtitle;

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          background: "linear-gradient(135deg, #0a0a0b 0%, #08120f 55%, #06121a 100%)",
          color: "#f4f4f5",
          padding: "64px 70px",
          fontFamily: "sans-serif",
        }}
      >
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
          }}
        >
          <div style={{ display: "flex", fontSize: 22, color: "#a7f3d0" }}>
            {eyebrow}
          </div>
          <div style={{ display: "flex", fontSize: 22, fontWeight: 700 }}>
            FrankX.AI
          </div>
        </div>

        <div
          style={{
            display: "flex",
            flexDirection: "column",
            maxWidth: 980,
          }}
        >
          <div
            style={{
              display: "flex",
              fontSize: titleSize,
              fontWeight: 760,
              lineHeight: 1.06,
              letterSpacing: "-2.4px",
            }}
          >
            {title}
          </div>
          {trimmedSubtitle ? (
            <div
              style={{
                display: "flex",
                marginTop: 24,
                fontSize: 25,
                lineHeight: 1.4,
                color: "#cbd5d1",
              }}
            >
              {trimmedSubtitle}
            </div>
          ) : null}
        </div>

        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            fontSize: 18,
            color: "#a1a1aa",
          }}
        >
          <div style={{ display: "flex", color: "#67e8f9" }}>{footer}</div>
          <div style={{ display: "flex" }}>Free to open. No email required.</div>
        </div>
      </div>
    ),
    { width: 1200, height: 630 },
  );
}
