module.exports = {
  darkMode: "class",
  content: [
    "./app/**/*.{js,jsx,ts,tsx}",
    "./components/**/*.{js,jsx,ts,tsx}",
    "./context/**/*.{ts,tsx}",
    "./theme/**/*.{ts,tsx}",
  ],
  presets: [require("nativewind/preset")],
  theme: {
    extend: {
      colors: {
        canvas: "#0D1110",
        surface: "#181F1C",
        raised: "#1F2723",
        hairline: "#28332E",
        lime: "#B8F838",
        emerald: "#22C55E",
        valorant: "#EF4444",
        hackathon: "#38BDF8",
        freefire: "#22C55E",
        bgmi: "#84CC16",
        prize: "#A855F7",
        ink: "#F8FAFC",
        muted: "#94A3B8",
        faint: "#64748B",
      },
      fontFamily: {
        body: ["SpaceGrotesk_400Regular"],
        "body-medium": ["SpaceGrotesk_500Medium"],
        "body-bold": ["SpaceGrotesk_600SemiBold"],
        display: ["SpaceGrotesk_700Bold"],
        mono: ["JetBrainsMono_500Medium"],
        "mono-bold": ["JetBrainsMono_700Bold"],
      },
      borderRadius: {
        card: "20px",
        panel: "16px",
      },
    },
  },
  plugins: [],
};
