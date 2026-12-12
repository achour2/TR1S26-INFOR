// Catégorie : rendu d'un composant
import { render, screen } from "@testing-library/react";
import { expect, it } from "vitest";
import EmptyState from "@/components/common/EmptyState";

it("affiche le message et le lien d'action", () => {
  render(<EmptyState title="Aucun voyage pour l'instant." actionLabel="Créer mon premier voyage" actionHref="/voyages/new" />);

  expect(screen.getByText("Aucun voyage pour l'instant.")).toBeInTheDocument();
  expect(screen.getByRole("link", { name: "Créer mon premier voyage" })).toHaveAttribute("href", "/voyages/new");
});

it("n'affiche pas de lien quand aucune action n'est fournie", () => {
  render(<EmptyState title="Aucune activité prévue ici." />);

  expect(screen.queryByRole("link")).not.toBeInTheDocument();
});
