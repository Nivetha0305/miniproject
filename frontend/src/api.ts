export const API =
  (import.meta as any).env?.VITE_API_URL ||
  `${window.location.protocol}//127.0.0.1:5000/api`;
