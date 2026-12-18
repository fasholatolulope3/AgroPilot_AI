module.exports = {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}"],
  theme: { extend: { colors: {
    // Brand palette from the product brief. "leaf" names are kept so existing classes still work.
    leaf: { DEFAULT: "#174C35", dark: "#0F3524", mid: "#2E8B57", lime: "#C7E78B", soft: "#E8F3E1" },
    ink: "#1E2A22", muted: "#6B756D", paper: "#F7F9F5",
  },
  boxShadow: { card: "0 1px 2px rgba(23,76,53,.06), 0 4px 16px rgba(23,76,53,.06)" },
  fontFamily: { sans: ["var(--font-body)", "system-ui", "sans-serif"] } } },
  plugins: [],
};
