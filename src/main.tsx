import React, { lazy, Suspense } from "react";
import ReactDOM from "react-dom/client";
import { setupIonicReact } from "@ionic/react";
import "@ionic/react/css/core.css";
import "@ionic/react/css/normalize.css";
import "@ionic/react/css/structure.css";
import "@ionic/react/css/typography.css";
import App from "./App";
import "./styles.css";

const AdminApp = lazy(() => import("./admin/AdminApp"));

setupIonicReact({ mode: "md", rippleEffect: false });
ReactDOM.createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    {/^\/admin(?:\/|$)/.test(window.location.pathname) ? (
      <Suspense fallback={<p role="status">Opening Mama Sy’s studio…</p>}>
        <AdminApp />
      </Suspense>
    ) : (
      <App />
    )}
  </React.StrictMode>,
);
