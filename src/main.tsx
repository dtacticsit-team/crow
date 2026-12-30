/* ── DT_Campaign Analytics ────────────────────────────────────────────────
   1. campaignId must match a row in the Campaign Registry Google Sheet.
   2. endpoint is the deployed Apps Script /exec URL.
   3. The canonical campaign name is resolved server-side from the registry.
   4. During local development without a server, DTCampaign is undefined
      (analytics.js loaded from /shared/ won't resolve) and all tracking
      calls are silently skipped by the typeof guard.            ──── */
declare global {
  interface Window {
    DTCampaign?: {
      init: (cfg: { campaignId: string; endpoint: string; campaignName?: string }) => void;
      track: (name: string, props?: Record<string, unknown>) => void;
    };
  }
}

if (typeof window !== 'undefined' && typeof window.DTCampaign !== 'undefined') {
  window.DTCampaign.init({
    campaignId:   'crow_campaign',
    campaignName: 'Thirsty Crow',
    endpoint:     'https://script.google.com/macros/s/AKfycby8oOjJaAZGGoGRmsrCf3X3fybLLWpnmhwflY8O9JGGuDDbtuHqQA-U7maxDgEFyjuO/exec'
  });
}
/* ─────────────────────────────────────────────────────────────────────────── */

import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./index.css";
import App from "./App";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <App />
  </StrictMode>
);
