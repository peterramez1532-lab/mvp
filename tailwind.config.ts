import type { Config } from "tailwindcss";
const config: Config = {
  content: ["./src/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: { extend: {
    colors: {
      ink: "#14213D", muted: "#667085", brand: "#172544",
      "brand-dark": "#0F1A32", surface: "#F6F7FA", line: "#E5E8EF"
    },
    boxShadow: { soft: "0 12px 40px rgba(16,24,40,.07)" }
  }},
  plugins: []
};
export default config;