import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import { HomePage } from "./HomePage";
import { StoreProvider } from "../state";
import { STORAGE_KEY } from "../types";
import { BACKUP_KEY } from "../lib/storage";

function renderHome() {
  localStorage.removeItem(STORAGE_KEY);
  localStorage.removeItem(BACKUP_KEY);
  return render(
    <StoreProvider>
      <MemoryRouter>
        <HomePage />
      </MemoryRouter>
    </StoreProvider>,
  );
}

describe("início — roteiro de teste", () => {
  it("mostra o app vazio e carrega a demonstração", async () => {
    const user = userEvent.setup();
    renderHome();
    expect(screen.getByText(/Agenda Buddy está vazio/)).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Ver demonstração" }));
    await waitFor(() => expect(screen.getByText("Ana Souza")).toBeInTheDocument());
    expect(screen.getByText("Carlos Mendes")).toBeInTheDocument();
    expect(screen.queryByText(/está vazio/)).not.toBeInTheDocument();
  });
});
