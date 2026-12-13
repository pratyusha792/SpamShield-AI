export default {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: { extend: {
    fontFamily: { display: ["Sora", "sans-serif"], sans: ["Manrope", "system-ui", "sans-serif"] },
    colors: { ink: { 950: "#070b16", 900: "#0b1120", 800: "#111a2e", 700: "#1a2540" }, cyanx: "#22d3ee", violetx: "#8b5cf6" },
  } },
  plugins: [],
};
