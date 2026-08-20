import { render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { HomePage } from "./HomePage";
import { StoreProvider } from "../state";
import { saveState } from "../lib/storage";
import { demoState } from "../lib/seed";

function renderHome() {
  localStorage.clear();
  return render(
    <StoreProvider>
      <MemoryRouter>
        <HomePage />
      </MemoryRouter>
    </StoreProvider>,
  );
}

describe("início — para o cliente", () => {
  it("explica que o cadastro fica no celular e deixa recuperar", () => {
    renderHome();
    expect(screen.getByText(/Seus clientes ficam neste celular/)).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Trazer meus clientes de volta" })).toBeInTheDocument();
  });

  it("mostra os clientes já salvos neste aparelho", async () => {
    localStorage.clear();
    saveState(demoState());
    render(
      <StoreProvider>
        <MemoryRouter>
          <HomePage />
        </MemoryRouter>
      </StoreProvider>,
    );
    await waitFor(() => expect(screen.getByText("Ana Souza")).toBeInTheDocument());
    expect(screen.queryByText(/ficam neste celular/)).not.toBeInTheDocument();
  });
});
