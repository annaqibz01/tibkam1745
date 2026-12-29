// src/App.tsx
import { HashRouter, Routes, Route, Navigate } from "react-router-dom";
import { ToastProvider } from "./context/ToastContext";
import {
  ProtectedRoute,
  BackendBootstrapGate,
  FirstBootSetupPage,
  LoginPage as Login,
} from "@/features/auth";
import DashboardLayout from "@/layouts/DashboardLayout/DashboardLayout";
import { DashboardPage as Dashboard } from "@/features/dashboard";
import { ProfilePage as Profile } from "@/features/profile";
import { UsersPage as Users } from "@/features/users";
import { MasterPage as Master } from "@/features/master";
import { KalenderPage as Kalender } from "@/features/kalender";
import { RambutPage as Rambut } from "@/features/rambut";
import {
  LaporanRambutPage as LaporanRambut,
  LaporanPerizinanPage as LaporanPerizinan,
  LaporanCenter,
} from "@/features/laporan";
import { PersonilPage as Personil } from "@/features/personil";
import { PerizinanPage as Perizinan } from "@/features/perizinan";
import { CustomTitleBar } from "@/components/shared";

export default function App() {
  return (
    <ToastProvider>
      <div className="flex flex-col h-screen w-screen overflow-hidden bg-gray-950 text-gray-100 select-none">
        <CustomTitleBar />

        <div className="flex-1 min-h-0 w-full overflow-hidden relative">
          <BackendBootstrapGate>
            {({ needsSetup }) => (
              <HashRouter>
                <Routes>
                  {needsSetup ? (
                    <>
                      <Route path="/setup" element={<FirstBootSetupPage />} />
                      <Route path="*" element={<Navigate to="/setup" replace />} />
                    </>
                  ) : (
                    <>
                      <Route path="/setup" element={<Navigate to="/login" replace />} />
                      <Route path="/login" element={<Login />} />

                      <Route
                        element={
                          <ProtectedRoute>
                            <DashboardLayout />
                          </ProtectedRoute>
                        }
                      >
                <Route path="/dashboard" element={<Dashboard />} />
                <Route path="/profile" element={<Profile />} />
                <Route path="/master" element={<Master />} />

                <Route
                  path="/users"
                  element={
                    <ProtectedRoute allowedRoles={["admin", "admin_rambut", "admin_humas"]}>
                      <Users />
                    </ProtectedRoute>
                  }
                />

                <Route
                  path="/personil"
                  element={
                    <ProtectedRoute allowedRoles={["admin", "admin_rambut"]}>
                      <Personil />
                    </ProtectedRoute>
                  }
                />

                <Route
                  path="/rambut"
                  element={
                    <ProtectedRoute
                      allowedRoles={["admin", "admin_rambut", "rambut"]}
                    >
                      <Rambut />
                    </ProtectedRoute>
                  }
                />

                <Route
                  path="/laporan"
                  element={
                    <ProtectedRoute
                      allowedRoles={["admin", "admin_rambut", "rambut", "admin_humas", "humas"]}
                    >
                      <LaporanCenter />
                    </ProtectedRoute>
                  }
                />

                <Route
                  path="/laporan/rambut"
                  element={
                    <ProtectedRoute
                      allowedRoles={["admin", "admin_rambut", "rambut"]}
                    >
                      <LaporanRambut />
                    </ProtectedRoute>
                  }
                />

                <Route
                  path="/laporan/perizinan"
                  element={
                    <ProtectedRoute
                      allowedRoles={["admin", "admin_humas", "humas"]}
                    >
                      <LaporanPerizinan />
                    </ProtectedRoute>
                  }
                />

                <Route
                  path="/kalender"
                  element={
                    <ProtectedRoute
                      allowedRoles={["admin", "admin_rambut", "rambut"]}
                    >
                      <Kalender />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/perizinan"
                  element={
                    <ProtectedRoute
                      allowedRoles={["admin", "admin_humas", "humas"]}
                    >
                      <Perizinan />
                    </ProtectedRoute>
                  }
                />
                      </Route>

                      <Route path="/" element={<Navigate to="/dashboard" replace />} />
                      <Route path="*" element={<Navigate to="/" replace />} />
                    </>
                  )}
                </Routes>
              </HashRouter>
            )}
          </BackendBootstrapGate>
        </div>
      </div>
    </ToastProvider>
  );
}
