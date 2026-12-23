const paths = {
  consultoria: <><path d="M7 32V19m11 13V12m11 20V6M4 36h32"/><path d="m5 13 11-6 8 2 9-6"/></>,
  formacao: <><path d="m3 13 17-8 17 8-17 8-17-8Zm6 4v12c7 5 15 5 22 0V17M36 14v15"/><path d="M16 28h8"/></>,
  renting: <><rect x="5" y="7" width="30" height="27" rx="2"/><path d="M5 17h30M11 12h2m6 0h2m6 0h2M13 24h14v6H13zM9 34v3m22-3v3"/></>,
  recrutamento: <><circle cx="20" cy="12" r="6"/><path d="M10 35v-5c0-6 4-10 10-10s10 4 10 10v5M5 18a5 5 0 0 0 0 10m30-10a5 5 0 0 1 0 10M3 35v-3m34 3v-3"/></>,
};
export default function ServiceIcon({ service }) {
  return <svg className="mf-service-icon" viewBox="0 0 40 40" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{paths[service]}</svg>;
}