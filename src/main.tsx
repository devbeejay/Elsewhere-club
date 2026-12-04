// Base styles load first, so component styles can override them.
import "./styles/tokens.css";
import "./styles/base.css";
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { App } from "./App.tsx";
import { readDemoOutcome } from "./services/payments.ts";
import { StoreProvider } from "./state/store.tsx";

readDemoOutcome();

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <StoreProvider>
      <App />
    </StoreProvider>
  </StrictMode>,
);
