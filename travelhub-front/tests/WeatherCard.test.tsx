// Catégories : appel d'API simulé + cas d'erreur + interaction
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, expect, it, vi } from "vitest";
import WeatherCard from "@/components/destinations/WeatherCard";

const reponse = (ok: boolean, body: unknown) => ({ ok, status: ok ? 200 : 502, json: async () => body }) as Response;

const meteoOk = {
  weather: {
    status: "ok",
    message: "",
    temperature_unit: "°C",
    days: [{ date: "2027-03-02", condition: "Ensoleillé", temperature_min: 4, temperature_max: 14, precipitation: 0, wind_speed: 10 }],
  },
};

afterEach(() => vi.restoreAllMocks());

it("affiche la météo renvoyée par l'API (appel simulé)", async () => {
  const spy = vi.spyOn(globalThis, "fetch").mockResolvedValue(reponse(true, meteoOk));
  render(<WeatherCard destinationId="7" />);

  expect(await screen.findByText("Ensoleillé")).toBeInTheDocument();
  expect(screen.getByText("2 mars 2027")).toBeInTheDocument();
  expect(spy).toHaveBeenCalledWith("/api/destinations/7/enrichissement");
});

it("affiche le message de Django quand la météo est hors période", async () => {
  vi.spyOn(globalThis, "fetch").mockResolvedValue(
    reponse(true, { weather: { status: "unavailable", message: "Prévisions disponibles 16 jours à l'avance.", days: [] } }),
  );
  render(<WeatherCard destinationId="7" />);

  expect(await screen.findByText("Prévisions disponibles 16 jours à l'avance.")).toBeInTheDocument();
});

it("affiche une erreur quand l'API échoue (cas d'erreur)", async () => {
  vi.spyOn(globalThis, "fetch").mockResolvedValue(reponse(false, { error: "Serveur injoignable. Réessayez plus tard." }));
  render(<WeatherCard destinationId="7" />);

  expect(await screen.findByRole("alert")).toHaveTextContent("Serveur injoignable");
});

it("relance la requête au clic sur Actualiser (interaction)", async () => {
  const spy = vi.spyOn(globalThis, "fetch").mockResolvedValue(reponse(true, meteoOk));
  render(<WeatherCard destinationId="7" />);
  await screen.findByText("Ensoleillé");

  await userEvent.click(screen.getByRole("button", { name: "Actualiser la météo" }));

  await waitFor(() => expect(spy).toHaveBeenCalledTimes(2));
});
