import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import App from "./App";

// Source stylesheet order, captured from the live pages' <link> tags.
import "./source/IllustratedState.Mulh0gdS.css";
import "./source/Navigation.CGuA9P9T.css";
import "./source/SiteFooter.B9xpcFfC.css";
import "./source/AnalyticsConsent.DElwmnns.css";
import "./source/DirectTemplateBrowser.xP-20ury.css";
import "./source/ProfilePublishPreview.COy0p-GN.css";
import "./source/EmbeddedCheckoutPanel.DnCkE6oA.css";
import "./source/AfterActionCheck.CnverWuP.css";
import "./source/LikeButton.BlEjaNoM.css";
import "./source/ActivityFeed.DNJaohrk.css";
import "./source/useGate.C4cKkBtR.css";
import "./source/SignupModal.g04CyyYT.css";
import "./source/UpgradeStep.BXnhqjLf.css";
import "./source/DemoVideo.BllMUczr.css";
import "./source/Testimonials.BGyYQdTb.css";
import "./source/index.Bq6_Hn67.css";
import "./source/HomeMotion.DjG5WKPF.css";
import "./source/HomeNext.BKu74Ia3.css";
import "./source/templates.D5jWQ9n6.css";
import "./palette.css";
import "./site/openreadme.css";
import "./builder.css";

// The old accounts were browser-only and unverifiable: drop them for good.
for (const key of ["gitskins_accounts", "gitskins_session"]) {
  try {
    localStorage.removeItem(key);
  } catch {
    /* storage blocked: nothing stored to remove */
  }
}

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
