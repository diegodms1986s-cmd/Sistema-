import { fireEvent, render, screen, waitFor } from "@testing-library/react";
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

describe("novo horário — data e hora", () => {
  it("ignora texto fora do formato e não coloca valor inválido no campo", async () => {
    renderForm();
    await waitFor(() => expect(screen.getByLabelText("Data")).toBeInTheDocument());
    const dateInput = screen.getByLabelText("Data") as HTMLInputElement;
    const timeInput = screen.getByLabelText("Hora") as HTMLInputElement;
    fireEvent.change(dateInput, { target: { value: "17/08/2026" } });
    fireEvent.change(timeInput, { target: { value: "02:00 PM" } });
    expect(dateInput.value).not.toBe("17/08/2026");
    expect(timeInput.value).not.toBe("02:00 PM");
    expect(screen.getByText(/Término previsto/)).toBeInTheDocument();
  });

  it("mostra aviso se data ou hora ficarem vazias", async () => {
    renderForm();
    await waitFor(() => expect(screen.getByLabelText("Data")).toBeInTheDocument());
    fireEvent.change(screen.getByLabelText("Data"), { target: { value: "" } });
    fireEvent.change(screen.getByLabelText("Hora"), { target: { value: "" } });
    fireEvent.submit(screen.getByRole("button", { name: "Salvar" }).closest("form")!);
    expect(await screen.findByText("Informe um horário válido.")).toBeInTheDocument();
  });

  it("mostra o término no horário de Brasília, não em UTC", async () => {
    renderForm();
    await waitFor(() => expect(screen.getByLabelText("Hora")).toBeInTheDocument());
    fireEvent.change(screen.getByLabelText("Serviço"), { target: { value: "svc_barba" } });
    fireEvent.change(screen.getByLabelText("Hora"), { target: { value: "10:00" } });
    expect(screen.getByText(/Término previsto:\s*10:30/)).toBeInTheDocument();
  });
});
