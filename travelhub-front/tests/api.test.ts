// Catégories : appel d'API simulé + cas d'erreur
import { afterEach, describe, expect, it, vi } from "vitest";

// Le paquet server-only refuse d'être importé hors serveur : on le neutralise pour le test.
vi.mock("server-only", () => ({}));
// cookies() n'existe pas hors d'une requête Next.js : on simule le cookie du JWT.
vi.mock("next/headers", () => ({
  cookies: async () => ({ get: () => ({ value: "faux-token" }) }),
}));

vi.stubEnv("DJANGO_API_URL", "http://django.test");
const { voyagesApi } = await import("@/lib/api");
const { gql } = await import("@/lib/graphql");

const reponse = (status: number, body: unknown) =>
  ({ ok: status >= 200 && status < 300, status, json: async () => body }) as Response;

afterEach(() => vi.restoreAllMocks());

describe("client REST", () => {
  it("envoie le JWT et renvoie la page de voyages (appel d'API simulé)", async () => {
    const spy = vi
      .spyOn(globalThis, "fetch")
      .mockResolvedValue(reponse(200, { count: 1, next: null, previous: null, results: [{ id: 1, titre: "Japon 2027" }] }));

    const page = await voyagesApi.list({ search: "Japon" });

    expect(page.results[0].titre).toBe("Japon 2027");
    expect(String(spy.mock.calls[0][0])).toBe("http://django.test/api/v1/voyages/?search=Japon");
    expect(spy.mock.calls[0][1]?.headers).toMatchObject({ Authorization: "Bearer faux-token" });
  });

  it("transforme un 404 de Django en ApiError (cas d'erreur)", async () => {
    vi.spyOn(globalThis, "fetch").mockResolvedValue(reponse(404, { detail: "Pas trouvé." }));

    await expect(voyagesApi.get(999)).rejects.toMatchObject({ status: 404, message: "Ressource introuvable." });
  });

  it("garde les erreurs de champ de DRF dans details (400)", async () => {
    const erreurs = { date_Fin: ["La fin doit être égale ou postérieure au début."] };
    vi.spyOn(globalThis, "fetch").mockResolvedValue(reponse(400, erreurs));

    await expect(voyagesApi.create({ titre: "X", description: "d", date_Debut: "2027-03-10", date_Fin: "2027-03-01", status: "planifie" }))
      .rejects.toMatchObject({ status: 400, details: erreurs });
  });

  it("signale un serveur injoignable (erreur réseau)", async () => {
    vi.spyOn(globalThis, "fetch").mockRejectedValue(new TypeError("fetch failed"));

    await expect(voyagesApi.list()).rejects.toMatchObject({ status: 0 });
  });
});

describe("client GraphQL", () => {
  it("envoie la query avec ses variables", async () => {
    const spy = vi.spyOn(globalThis, "fetch").mockResolvedValue(reponse(200, { data: { voyage: { id: "1" } } }));

    const data = await gql<{ voyage: { id: string } }>("query($id: Int!) { voyage(id: $id) { id } }", { id: 1 });

    expect(data.voyage.id).toBe("1");
    expect(JSON.parse(String(spy.mock.calls[0][1]?.body))).toMatchObject({ variables: { id: 1 } });
  });

  it("lève une erreur quand GraphQL répond 200 avec errors (cas d'erreur)", async () => {
    vi.spyOn(globalThis, "fetch").mockResolvedValue(
      reponse(200, { data: null, errors: [{ message: "Les dates de destination doivent rester dans celles du voyage." }] }),
    );

    await expect(gql("mutation { x }")).rejects.toMatchObject({
      status: 400,
      message: "Les dates de destination doivent rester dans celles du voyage.",
    });
  });
});
