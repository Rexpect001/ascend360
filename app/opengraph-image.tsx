import { ImageResponse } from "next/og";

export const alt = "The AJ Foundation — opening doors to global opportunity for young Nigerians";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OgImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "72px 80px",
          background: "#0B1F4D",
          color: "#FFFFFF",
          fontFamily: "Georgia, serif",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
          <div style={{ width: 72, height: 72, borderRadius: 18, background: "#173C8C", display: "flex", alignItems: "flex-end", justifyContent: "center", paddingBottom: 12 }}>
            <div style={{ width: 44, height: 22, borderTopLeftRadius: 22, borderTopRightRadius: 22, background: "#F5A524" }} />
          </div>
          <div style={{ display: "flex", flexDirection: "column" }}>
            <div style={{ fontSize: 40, fontWeight: 700 }}>The AJ Foundation</div>
            <div style={{ fontSize: 20, color: "#B7CAF0", letterSpacing: 3, textTransform: "uppercase", fontFamily: "sans-serif" }}>
              Education · Opportunity · Climate
            </div>
          </div>
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
          <div style={{ fontSize: 66, lineHeight: 1.08, fontWeight: 700, maxWidth: 980 }}>
            Talent is everywhere in Nigeria. Opportunity should be too.
          </div>
          <div style={{ display: "flex", gap: 14, fontFamily: "sans-serif", fontSize: 24 }}>
            <div style={{ background: "#C5192D", padding: "8px 16px", borderRadius: 999 }}>SDG 4</div>
            <div style={{ background: "#E5243B", padding: "8px 16px", borderRadius: 999 }}>SDG 1</div>
            <div style={{ background: "#3F7E44", padding: "8px 16px", borderRadius: 999 }}>SDG 13</div>
          </div>
        </div>
        <div style={{ height: 8, width: 160, background: "#F5A524", borderRadius: 8 }} />
      </div>
    ),
    size
  );
}
