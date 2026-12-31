import { ImageResponse } from "next/og";

export const alt = "A Magical Beginning — Happy New Year 2027";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          color: "#f7e7ce",
          background: "radial-gradient(ellipse at 50% 20%, #1e2851 0%, #080f2d 45%, #050505 100%)",
          fontFamily: "Georgia, serif",
          position: "relative",
        }}
      >
        <div style={{ position: "absolute", inset: 22, border: "1px solid #ffd70088", display: "flex" }} />
        <div style={{ color: "#ffd700", fontSize: 19, letterSpacing: "0.34em", marginBottom: 20 }}>
          A MAGICAL BEGINNING
        </div>
        <div style={{ color: "#ffffff", fontSize: 31, fontStyle: "italic", marginBottom: 10 }}>
          DEAR
        </div>
        <div style={{ color: "#fff4dc", fontSize: 116, textShadow: "0 0 36px #ffd70077", lineHeight: 1 }}>
          2027
        </div>
        <div style={{ color: "#ffd700", fontSize: 36, fontStyle: "italic", marginTop: 22 }}>
          Happy New Year
        </div>
        <div style={{ color: "#f7e7ceaa", fontSize: 19, marginTop: 22 }}>
          A little starlight. A beautiful new beginning.
        </div>
      </div>
    ),
    { ...size },
  );
}
