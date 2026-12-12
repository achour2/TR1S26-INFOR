import { expect, it } from "vitest";
import { formatDate, formatPeriode, nombreDeJours } from "@/lib/format";

it("formate une date sans décalage de fuseau horaire", () => {
  expect(formatDate("2027-03-01")).toBe("1 mars 2027");
});

it("affiche une période et compte les jours inclusifs", () => {
  expect(formatPeriode("2027-03-01", "2027-03-14")).toBe("1 mars 2027 → 14 mars 2027");
  expect(nombreDeJours("2027-03-01", "2027-03-14")).toBe(14);
});
