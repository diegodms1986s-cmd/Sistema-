import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { WelcomePage } from "./WelcomePage";
import { StoreProvider } from "../state";
import { saveState } from "../lib/storage";
import { demoState } from "../lib/seed";
import { markEntered } from "../lib/session";

function renderWelcome() {
  localStorage.clear();
  return render(
    <StoreProvider>
      <MemoryRouter initialEntries={["/"]}>
        <Routes>
          <Route path="/" element={<WelcomePage />} />
          <Route path="/plataforma" element={<div>Plataforma aberta</div>} />
        </Routes>
      </MemoryRouter>
    </StoreProvider>,
  );
}

describe("tela inicial — botão Home", () => {
  it("entra direto na plataforma ao tocar em Home", async () => {
    const user = userEvent.setup();
    renderWelcome();
    expect(screen.getByRole("link", { name: "Home" })).toBeInTheDocument();
    await user.click(screen.getByRole("link", { name: "Home" }));
    expect(screen.getByText("Plataforma aberta")).toBeInTheDocument();
  });

  it("já entra na plataforma se existir cadastro", () => {
    localStorage.clear();
    saveState(demoState());
    render(
      <StoreProvider>
        <MemoryRouter initialEntries={["/"]}>
          <Routes>
            <Route path="/" element={<WelcomePage />} />
            <Route path="/plataforma" element={<div>Plataforma aberta</div>} />
          </Routes>
        </MemoryRouter>
      </StoreProvider>,
    );
    expect(screen.getByText("Plataforma aberta")).toBeInTheDocument();
    expect(screen.queryByRole("link", { name: "Home" })).not.toBeInTheDocument();
  });

  it("abre a plataforma sem esperar se o usuário já entrou antes", () => {
    localStorage.clear();
    markEntered();
    render(
      <StoreProvider>
        <MemoryRouter initialEntries={["/"]}>
          <Routes>
            <Route path="/" element={<WelcomePage />} />
            <Route path="/plataforma" element={<div>Plataforma aberta</div>} />
          </Routes>
        </MemoryRouter>
      </StoreProvider>,
    );
    expect(screen.getByText("Plataforma aberta")).toBeInTheDocument();
  });
});
