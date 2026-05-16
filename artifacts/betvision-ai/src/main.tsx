import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import App from "./App";
import "./index.css";
import { ErrorBoundary } from "./components/error-boundary";
import { FullPageLoader } from "./components/page-loader";

const root = document.getElementById("root");
if (!root) throw new Error("Root element #root not found in DOM");

createRoot(root).render(
  <StrictMode>
    <ErrorBoundary>
      <App />
    </ErrorBoundary>
  </StrictMode>,
);
