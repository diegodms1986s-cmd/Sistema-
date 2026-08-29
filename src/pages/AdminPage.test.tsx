import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import { ADMIN_SESSION_KEY, AUTHORIZED_ADMIN_EMAIL } from "../lib/admin";
import { AdminPage } from "./AdminPage";

function renderAdmin() {
  localStorage.clear();
  return render(
    <MemoryRouter>
      <AdminPage />
    </MemoryRouter>,
  );
}

describe("administração do admin", () => {
  it("recusa e-mail que não está autorizado", async () => {
    const user = userEvent.setup();
    renderAdmin();
    await user.type(screen.getByLabelText(/E-mail do admin/i), "outro@email.com");
    await user.click(screen.getByRole("button", { name: "Entrar na administração" }));
    expect(screen.getByText(/E-mail não autorizado/)).toBeInTheDocument();
    expect(screen.queryByText(AUTHORIZED_ADMIN_EMAIL)).not.toBeInTheDocument();
  });

  it("entra no painel com o e-mail autorizado", async () => {
    const user = userEvent.setup();
    renderAdmin();
    await user.type(screen.getByLabelText(/E-mail do admin/i), AUTHORIZED_ADMIN_EMAIL);
    await user.click(screen.getByRole("button", { name: "Entrar na administração" }));
    expect(screen.getByText(AUTHORIZED_ADMIN_EMAIL)).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /Empresa/ })).toBeInTheDocument();
    expect(localStorage.getItem(ADMIN_SESSION_KEY)).toBe(AUTHORIZED_ADMIN_EMAIL);
  });

  it("sai da administração e pede o e-mail de novo", async () => {
    const user = userEvent.setup();
    renderAdmin();
    await user.type(screen.getByLabelText(/E-mail do admin/i), AUTHORIZED_ADMIN_EMAIL);
    await user.click(screen.getByRole("button", { name: "Entrar na administração" }));
    await user.click(screen.getByRole("button", { name: "Sair da administração" }));
    expect(screen.getByRole("button", { name: "Entrar na administração" })).toBeInTheDocument();
    expect(localStorage.getItem(ADMIN_SESSION_KEY)).toBeNull();
  });
});
