import { createRoot } from "react-dom/client";
import App from "./App";
import "./index.css";
import { getAuthToken } from "./lib/auth-token";

const originalFetch = window.fetch.bind(window);
window.fetch = (input, init = {}) => {
  const url = typeof input === "string" ? input : (input as Request).url;
  const token = getAuthToken();
  if (url.includes("/api/") && token) {
    init.headers = { ...(init.headers || {}), Authorization: `Bearer ${token}` };
  }
  return originalFetch(input, init);
};

createRoot(document.getElementById("root")!).render(<App />);
