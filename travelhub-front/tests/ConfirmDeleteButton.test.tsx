// Catégorie : interaction utilisateur
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, it, vi } from "vitest";
import ConfirmDeleteButton from "@/components/common/ConfirmDeleteButton";

vi.mock("sonner", () => ({ toast: { success: vi.fn(), error: vi.fn() } }));

it("demande une confirmation avant d'appeler l'action de suppression", async () => {
  const user = userEvent.setup();
  const action = vi.fn().mockResolvedValue({});
  render(<ConfirmDeleteButton action={action} title="Supprimer « Japon 2027 » ?" description="Suppression définitive." />);

  // 1er clic : la fenêtre de confirmation s'ouvre, rien n'est supprimé
  await user.click(screen.getByRole("button", { name: "Supprimer" }));
  expect(await screen.findByText("Supprimer « Japon 2027 » ?")).toBeInTheDocument();
  expect(action).not.toHaveBeenCalled();

  // 2e clic : confirmation → l'action est appelée une fois
  await user.click(screen.getByRole("button", { name: "Confirmer la suppression" }));
  await waitFor(() => expect(action).toHaveBeenCalledTimes(1));
});

it("n'appelle pas l'action si l'utilisateur annule", async () => {
  const user = userEvent.setup();
  const action = vi.fn();
  render(<ConfirmDeleteButton action={action} title="Supprimer ?" description="Suppression définitive." />);

  await user.click(screen.getByRole("button", { name: "Supprimer" }));
  await user.click(await screen.findByRole("button", { name: "Annuler" }));
  expect(action).not.toHaveBeenCalled();
});
