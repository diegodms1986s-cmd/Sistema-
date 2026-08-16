import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { AppointmentFormPage } from "./AppointmentFormPage";
import { StoreProvider } from "../state";
import { demoState } from "../lib/seed";
import { STORAGE_KEY } from "../types";

function renderForm() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(demoState()));
  return render(
    <StoreProvider>
      <MemoryRouter initialEntries={["/agenda/novo"]}>
        <Routes>
          <Route path="/agenda/novo" element={<AppointmentFormPage />} />
          <Route path="/agenda" element={<p>Agenda ok</p>} />
        </Routes>
      </MemoryRouter>
    </StoreProvider>,
  );
}

describe("novo horário — roteiro de teste", () => {
  it("não trava a tela se o horário estiver incompleto", async () => {
    renderForm();
    await waitFor(() => expect(screen.getByText("Novo horário")).toBeInTheDocument());
    fireEvent.change(screen.getByLabelText("Início"), { target: { value: "" } });
    expect(screen.getByText(/Término previsto/)).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Salvar" })).toBeEnabled();
  });

  it("mostra erro amigável com data inválida ao salvar", async () => {
    const user = userEvent.setup();
    renderForm();
    await waitFor(() => expect(screen.getByLabelText("Cliente")).toBeInTheDocument());
    await user.selectOptions(screen.getByLabelText("Cliente"), "cli_lucia");
    await user.selectOptions(screen.getByLabelText("Serviço"), "svc_corte");
    fireEvent.change(screen.getByLabelText("Início"), { target: { value: "2026-08-17T" } });
    fireEvent.submit(screen.getByRole("button", { name: "Salvar" }).closest("form")!);
    expect(await screen.findByText("Informe um horário válido.")).toBeInTheDocument();
  });
});
