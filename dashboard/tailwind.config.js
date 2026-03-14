/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./src/**/*.{js,jsx,ts,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        'dashboard-bg': '#0f172a', /* slate-900 */
        'dashboard-card': '#1e293b', /* slate-800 */
        'dashboard-accent': '#38bdf8', /* sky-400 */
        'status-allowed': '#10b981', /* emerald-500 */
        'status-challenged': '#f59e0b', /* amber-500 */
        'status-blocked': '#e11d48', /* rose-600 */
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
      }
    },
  },
  plugins: [],
}
