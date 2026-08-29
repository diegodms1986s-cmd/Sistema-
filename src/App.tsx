import { Capacitor } from "@capacitor/core";
import { BrowserRouter, HashRouter, Navigate, Route, Routes } from "react-router-dom";
import { Shell } from "./components/Shell";
import { AgendaPage } from "./pages/AgendaPage";
import { AppointmentFormPage } from "./pages/AppointmentFormPage";
import { ClientDetailPage } from "./pages/ClientDetailPage";
import { ClientFormPage } from "./pages/ClientFormPage";
import { ClientsPage } from "./pages/ClientsPage";
import { CompanyPage } from "./pages/CompanyPage";
import { HomePage } from "./pages/HomePage";
import { MorePage } from "./pages/MorePage";
import { ReportsPage } from "./pages/ReportsPage";
import { ServicesPage } from "./pages/ServicesPage";
import { WelcomePage } from "./pages/WelcomePage";
import { AdminPage } from "./pages/AdminPage";
import { FarmaciaPage } from "./pages/FarmaciaPage";
import { StoreProvider } from "./state";

const Router = Capacitor.isNativePlatform() ? HashRouter : BrowserRouter;

export default function App() {
  return (
    <StoreProvider>
      <Router>
        <Shell>
          <Routes>
            <Route path="/" element={<WelcomePage />} />
            <Route path="/plataforma" element={<HomePage />} />
            <Route path="/agenda" element={<AgendaPage />} />
            <Route path="/agenda/novo" element={<AppointmentFormPage />} />
            <Route path="/agenda/:id" element={<AppointmentFormPage />} />
            <Route path="/clientes" element={<ClientsPage />} />
            <Route path="/clientes/novo" element={<ClientFormPage />} />
            <Route path="/clientes/:id" element={<ClientDetailPage />} />
            <Route path="/clientes/:id/editar" element={<ClientFormPage />} />
            <Route path="/servicos" element={<ServicesPage />} />
            <Route path="/empresa" element={<CompanyPage />} />
            <Route path="/relatorios" element={<ReportsPage />} />
            <Route path="/mais" element={<MorePage />} />
            <Route path="/admin" element={<AdminPage />} />
            <Route path="/administracao" element={<AdminPage />} />
            <Route path="/farmacia" element={<FarmaciaPage />} />
            <Route path="*" element={<Navigate to="/plataforma" replace />} />
          </Routes>
        </Shell>
      </Router>
    </StoreProvider>
  );
}
