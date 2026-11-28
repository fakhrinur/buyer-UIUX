import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        vanilla: "#FFF8E0",
        kiwi: "#C1D653",
        tropicana: "#769F13",
        candy: "#FFD800",
        applered: "#AD1F07",
        mandarin: "#F57D44",
        darktext: "#3B382B",
      },
      fontFamily: {
        sans: ["Nunito", "system-ui", "sans-serif"],
      },
      borderRadius: {
        "4xl": "2rem",
      },
      boxShadow: {
        soft: "0 10px 30px -12px rgba(59, 56, 43, 0.25)",
        candy: "0 12px 24px -10px rgba(255, 216, 0, 0.75)",
      },
    },
  },
  plugins: [],
};
export default config;
