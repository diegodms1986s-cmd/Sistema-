import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import { ClientsPage } from "./ClientsPage";
import { StoreProvider } from "../state";
import { demoState } from "../lib/seed";
import { STORAGE_KEY } from "../types";

function renderClients() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(demoState()));
  return render(
    <StoreProvider>
      <MemoryRouter>
        <ClientsPage />
      </MemoryRouter>
    </StoreProvider>,
  );
}

describe("lista de clientes", () => {
  it("mostra clientes salvos e filtra a busca", async () => {
    const user = userEvent.setup();
    renderClients();
    await waitFor(() => expect(screen.getByText("Ana Souza")).toBeInTheDocument());
    expect(screen.getByText("Carlos Mendes")).toBeInTheDocument();
    await user.type(screen.getByPlaceholderText(/Buscar/i), "lucia");
    expect(screen.getByText("Lúcia Ferreira")).toBeInTheDocument();
    expect(screen.queryByText("Ana Souza")).not.toBeInTheDocument();
  });
});
