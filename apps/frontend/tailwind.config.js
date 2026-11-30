/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./app/**/*.{js,jsx,ts,tsx}",
    "./components/**/*.{js,jsx,ts,tsx}",
    "./hooks/**/*.{js,jsx,ts,tsx}",
    "./lib/**/*.{js,jsx,ts,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        bark: {
          50: "#f4efe5",
          100: "#e7dfd0",
          200: "#d3c4af",
          300: "#c4ad90",
          400: "#b8946f",
          500: "#a57c54",
          600: "#8d6947",
          700: "#6c5541",
          800: "#493b2f",
          900: "#30271f",
          950: "#241c17",
        },
        amberglass: "#dfb084",
      },
      fontFamily: {
        sans: ['"Segoe UI"', "Arial", "sans-serif"],
      },
      boxShadow: {
        brand: "0 20px 45px rgba(30, 27, 22, 0.2)",
        soft: "0 10px 30px rgba(0, 0, 0, 0.12)",
      },
      backgroundImage: {
        "brand-gradient":
          "linear-gradient(135deg, #5b2a16 0%, #401c11 45%, #2c150d 100%)",
        "amber-gradient": "linear-gradient(135deg, #ffa94d 0%, #ff8618 100%)",
        "sand-gradient": "linear-gradient(135deg, #fff4e6 0%, #ffe4c7 100%)",
      },
      maxWidth: {
        site: "1100px",
      },
    },
  },
  plugins: [],
};
