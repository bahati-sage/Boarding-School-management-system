/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        ink: "#0F172A",
        stone: "#F4F1EA",
        accent: "#E06C3C",
        teal: "#1D7C7B",
        gold: "#D4A836"
      },
      boxShadow: {
        soft: "0 12px 30px rgba(15, 23, 42, 0.08)",
        lift: "0 20px 60px rgba(15, 23, 42, 0.16)"
      }
    }
  },
  plugins: []
};
