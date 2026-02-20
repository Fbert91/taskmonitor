/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        priority: {
          low: '#10b981',
          medium: '#f59e0b',
          high: '#ef4444',
        },
        status: {
          todo: '#6b7280',
          inProgress: '#3b82f6',
          done: '#10b981',
        },
      },
    },
  },
  plugins: [],
}
