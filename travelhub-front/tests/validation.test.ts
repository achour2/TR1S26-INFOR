// Catégorie : validation d'un formulaire
import { describe, expect, it } from "vitest";
import { activiteSchema, destinationSchema, voyageSchema } from "@/lib/validation";

const voyageValide = {
  titre: "Japon 2027",
  description: "Deux semaines entre Tokyo et Kyoto.",
  date_Debut: "2027-03-01",
  date_Fin: "2027-03-14",
  status: "planifie",
};

describe("formulaire de voyage", () => {
  it("accepte un voyage valide", () => {
    expect(voyageSchema.safeParse(voyageValide).success).toBe(true);
  });

  it("refuse une date de fin antérieure au début", () => {
    const r = voyageSchema.safeParse({ ...voyageValide, date_Fin: "2027-02-20" });
    expect(r.success).toBe(false);
    expect(r.error?.issues[0].path).toEqual(["date_Fin"]);
  });

  it("refuse une description vide et un statut inconnu", () => {
    const r = voyageSchema.safeParse({ ...voyageValide, description: "  ", status: "perdu" });
    expect(r.success).toBe(false);
    expect(r.error?.issues.map((i) => i.path[0])).toEqual(expect.arrayContaining(["description", "status"]));
  });
});

describe("formulaire de destination", () => {
  it("refuse un départ avant l'arrivée", () => {
    const r = destinationSchema.safeParse({ ville: "Kyoto", pays: "Japon", dateArrive: "2027-03-05", dateDepart: "2027-03-02" });
    expect(r.success).toBe(false);
    expect(r.error?.issues[0].path).toEqual(["dateDepart"]);
  });
});

describe("formulaire d'activité", () => {
  it("accepte un coût vide (0) et une virgule décimale", () => {
    const base = { nom: "Temple", categorie: "Visite", date: "2027-03-03", description: "Visite guidée" };
    expect(activiteSchema.parse({ ...base, cout: "" }).cout).toBe("0");
    expect(activiteSchema.parse({ ...base, cout: "12,50" }).cout).toBe("12.50");
  });

  it("exige une description (règle du modèle Django)", () => {
    const r = activiteSchema.safeParse({ nom: "Temple", categorie: "Visite", date: "2027-03-03", description: " ", cout: "0" });
    expect(r.success).toBe(false);
    expect(r.error?.issues[0].path).toEqual(["description"]);
  });

  it("refuse un coût négatif", () => {
    const r = activiteSchema.safeParse({ nom: "Temple", categorie: "Visite", date: "2027-03-03", cout: "-5" });
    expect(r.success).toBe(false);
  });
});
