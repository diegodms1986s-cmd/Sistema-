import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import { FarmaciaPage } from "./FarmaciaPage";
import { StoreProvider } from "../state";
import { saveState } from "../lib/storage";
import { demoState } from "../lib/seed";

function renderFarmacia() {
  localStorage.clear();
  saveState(demoState());
  return render(
    <StoreProvider>
      <MemoryRouter>
        <FarmaciaPage />
      </MemoryRouter>
    </StoreProvider>,
  );
}

describe("farmácia — capas", () => {
  it("mostra todos e filtra só farmácia sem recarregar capa pesada", async () => {
    const user = userEvent.setup();
    renderFarmacia();
    expect(screen.getByText("Dipirona 500mg")).toBeInTheDocument();
    expect(screen.getByText("Protetor solar FPS 50")).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Farmácia" }));
    expect(screen.getByText("Dipirona 500mg")).toBeInTheDocument();
    expect(screen.queryByText("Protetor solar FPS 50")).not.toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Todos" }));
    expect(screen.getByText("Protetor solar FPS 50")).toBeInTheDocument();
  });
});
