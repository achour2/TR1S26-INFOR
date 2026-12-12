// Catégories : validation de formulaire + interaction + appel d'API simulé
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, expect, it, vi } from "vitest";
import LoginForm from "@/components/auth/LoginForm";

const push = vi.fn();
let searchParams = new URLSearchParams();
vi.mock("next/navigation", () => ({
  useRouter: () => ({ push, refresh: vi.fn() }),
  useSearchParams: () => searchParams,
}));

afterEach(() => {
  vi.restoreAllMocks();
  push.mockReset();
  searchParams = new URLSearchParams();
});

it("affiche une erreur si les champs sont vides, sans appeler le serveur", async () => {
  const fetchSpy = vi.spyOn(globalThis, "fetch");
  render(<LoginForm />);

  await userEvent.click(screen.getByRole("button", { name: "Se connecter" }));

  expect(screen.getByRole("alert")).toHaveTextContent("Remplissez les deux champs.");
  expect(fetchSpy).not.toHaveBeenCalled();
});

it("affiche le message du serveur quand les identifiants sont refusés", async () => {
  vi.spyOn(globalThis, "fetch").mockResolvedValue({
    ok: false,
    status: 401,
    json: async () => ({ error: "Identifiants invalides ou compte non activé." }),
  } as Response);
  render(<LoginForm />);

  await userEvent.type(screen.getByLabelText("Nom d'utilisateur"), "alice");
  await userEvent.type(screen.getByLabelText("Mot de passe"), "mauvais");
  await userEvent.click(screen.getByRole("button", { name: "Se connecter" }));

  expect(await screen.findByRole("alert")).toHaveTextContent("Identifiants invalides");
  expect(push).not.toHaveBeenCalled();
});

it("redirige vers la page demandée après une connexion réussie", async () => {
  searchParams = new URLSearchParams("next=/voyages/3");
  const fetchSpy = vi.spyOn(globalThis, "fetch").mockResolvedValue({ ok: true, status: 200, json: async () => ({ ok: true }) } as Response);
  render(<LoginForm />);

  await userEvent.type(screen.getByLabelText("Nom d'utilisateur"), "alice");
  await userEvent.type(screen.getByLabelText("Mot de passe"), "Motdepasse123!");
  await userEvent.click(screen.getByRole("button", { name: "Se connecter" }));

  await waitFor(() => expect(push).toHaveBeenCalledWith("/voyages/3"));
  expect(fetchSpy).toHaveBeenCalledWith("/api/auth/login", expect.objectContaining({ method: "POST" }));
});

it("refuse une redirection vers un autre site", async () => {
  searchParams = new URLSearchParams("next=//site-pirate.com");
  vi.spyOn(globalThis, "fetch").mockResolvedValue({ ok: true, status: 200, json: async () => ({ ok: true }) } as Response);
  render(<LoginForm />);

  await userEvent.type(screen.getByLabelText("Nom d'utilisateur"), "alice");
  await userEvent.type(screen.getByLabelText("Mot de passe"), "x");
  await userEvent.click(screen.getByRole("button", { name: "Se connecter" }));

  await waitFor(() => expect(push).toHaveBeenCalledWith("/dashboard"));
});
