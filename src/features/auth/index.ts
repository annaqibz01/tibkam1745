// src/features/auth/index.ts
export { default as LoginPage } from "./pages/Login";
export { default as Login } from "./pages/Login";
export { default as FirstBootSetupPage } from "./pages/FirstBootSetup";
export { ProtectedRoute } from "./components/ProtectedRoute";
export {
  BackendBootstrapGate,
  useBackendBootstrapState,
} from "./components/BackendBootstrapGate";
export { useAuth } from "./hooks/useAuth";