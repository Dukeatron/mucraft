import { describe, expect, it } from "vitest";
import { emailError, fieldErrors, mcError, nameError, phoneError } from "../src/lib/schema";

describe("form rules (SPEC §6.3)", () => {
  it("rejects free-mail when no allow-list is set", () => {
    expect(emailError("someone@gmail.com")).toBe("Use your official college email.");
    expect(emailError("someone@yahoo.co.in")).toBe("Use your official college email.");
    expect(emailError("someone@college.edu.in")).toBeUndefined();
  });
  it("accepts allowed domains and their subdomains only", () => {
    const allowed = ["college.edu.in"];
    expect(emailError("a@college.edu.in", allowed)).toBeUndefined();
    expect(emailError("a@cs.college.edu.in", allowed)).toBeUndefined();
    expect(emailError("a@evilcollege.edu.in", allowed)).toBeDefined();
    expect(emailError("a@other.ac.in", allowed)).toBeDefined();
  });
  it("names: 2–60 letters, spaces and . ' -", () => {
    expect(nameError("A")).toBeDefined();
    expect(nameError("  Priya   Shah ")).toBeUndefined();
    expect(nameError("Zoë O'Neil-Ray")).toBeUndefined();
    expect(nameError("Robert'); drop")).toBeDefined();
  });
  it("Java usernames only", () => {
    expect(mcError("")).toBeUndefined();
    expect(mcError("Mu_Fan07")).toBeUndefined();
    expect(mcError("has space")).toBeDefined();
  });
  it("Indian mobile pre-check", () => {
    expect(phoneError("+91", "98765 43210")).toBeUndefined();
    expect(phoneError("+91", "12345")).toBeDefined();
  });
  it("terms must be accepted", () => {
    expect(fieldErrors({ name: "Priya", countryCode: "+91", phone: "9876543210", email: "p@college.edu.in", acceptTerms: false }).acceptTerms).toBeDefined();
  });
});

describe("buffer numbering (first 10 hidden, next 50 restart at #1)", async () => {
  const { displayTicketNumber, publicTaken, isBufferTicket, totalCapacity } = await import("../site.config");
  it("numbers", () => {
    expect(totalCapacity).toBe(60);
    expect([1, 10, 11, 12, 60].map(displayTicketNumber)).toEqual([1, 10, 1, 2, 50]);
    expect([10, 11].map(isBufferTicket)).toEqual([true, false]);
  });
  it("public counter ignores the buffer", () => {
    expect([0, 9, 10, 11, 60].map(publicTaken)).toEqual([0, 0, 0, 1, 50]);
  });
});
