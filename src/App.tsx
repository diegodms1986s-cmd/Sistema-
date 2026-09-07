import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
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
import { StoreProvider } from "./state";

export default function App() {
  return (
    <StoreProvider>
      <BrowserRouter>
        <Shell>
          <Routes>
            <Route path="/" element={<HomePage />} />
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
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </Shell>
      </BrowserRouter>
    </StoreProvider>
  );
}
