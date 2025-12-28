/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./App.{js,jsx,ts,tsx}", "./src/**/*.{js,jsx,ts,tsx}"],
  presets: [require("nativewind/preset")],
  theme: {
    extend: {
      colors: {
        primary: "#1E3A8A", // Deep Blue
        secondary: "#3B82F6", // Lighter Blue
        accent: "#60A5FA",
        background: "#F3F4F6", // Light Gray
        surface: "#FFFFFF",
      },
    },
  },
  plugins: [],
};
