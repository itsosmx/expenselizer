import { ImageResponse } from "next/og";

// Route segment config
export const runtime = "edge";

// Image metadata
export const alt = "Expenselizer - Expense Tracker";
export const size = {
  width: 1200,
  height: 630,
};

export const contentType = "image/png";

// Image generation
export default async function Image() {
  return new ImageResponse(
    (
      <div
        style={{
          height: "100%",
          width: "100%",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          backgroundColor: "#030712", // dark background
          position: "relative",
        }}
      >
        {/* Background Gradients */}
        <div
          style={{
            position: "absolute",
            top: "-20%",
            left: "-10%",
            width: "600px",
            height: "600px",
            background: "radial-gradient(circle, rgba(59,130,246,0.3) 0%, rgba(59,130,246,0) 70%)",
            filter: "blur(40px)",
          }}
        />
        <div
          style={{
            position: "absolute",
            bottom: "-20%",
            right: "-10%",
            width: "700px",
            height: "700px",
            background: "radial-gradient(circle, rgba(168,85,247,0.3) 0%, rgba(168,85,247,0) 70%)",
            filter: "blur(50px)",
          }}
        />

        {/* Content Container */}
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            zIndex: 10,
          }}
        >
          {/* Logo Section */}
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              marginBottom: "30px",
            }}
          >
            <div
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                width: "100px",
                height: "100px",
                borderRadius: "24px",
                background: "linear-gradient(135deg, #3b82f6 0%, #a855f7 100%)",
                boxShadow: "0 0 40px rgba(168, 85, 247, 0.4)",
                marginRight: "30px",
              }}
            >
              <svg
                width="60"
                height="60"
                viewBox="0 0 24 24"
                fill="none"
                stroke="white"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M19 7V4a1 1 0 0 0-1-1H5a2 2 0 0 0 0 4h15a1 1 0 0 1 1 1v4h-3a2 2 0 0 0 0 4h3a1 1 0 0 0 1-1v-2a1 1 0 0 0-1-1" />
                <path d="M3 5v14a2 2 0 0 0 2 2h15a1 1 0 0 0 1-1v-4" />
              </svg>
            </div>
            <div
              style={{
                fontSize: 90,
                fontWeight: 600,
                background: "linear-gradient(to right, #ffffff, #e2e8f0)",
                backgroundClip: "text",
                color: "transparent",
                letterSpacing: "-0.03em",
              }}
            >
              Expenselizer
            </div>
          </div>

          {/* Subtitle */}
          <div
            style={{
              fontSize: 36,
              color: "#94a3b8",
              textAlign: "center",
              maxWidth: "900px",
              fontWeight: 400,
              lineHeight: 1.4,
            }}
          >
            Expense management simplified with Telegram integration.
          </div>
          <div
            style={{
              marginTop: "40px",
              display: "flex",
              alignItems: "center",
              padding: "12px 24px",
              background: "rgba(255,255,255,0.05)",
              borderRadius: "50px",
              border: "1px solid rgba(255,255,255,0.1)",
            }}
          >
             <div style={{ color: "#e2e8f0", fontSize: 24, display: 'flex', alignItems: 'center' }}>
                Start your 7-day free trial today
             </div>
          </div>
        </div>
      </div>
    ),
    {
      ...size,
    }
  );
}
