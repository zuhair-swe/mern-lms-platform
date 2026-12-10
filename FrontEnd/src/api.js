// One place for the backend address.
// On Vercel, VITE_API_URL is the Render backend URL.
// On Zuhair's computer, the fallback keeps local development working.
const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000";

export default API_URL;
