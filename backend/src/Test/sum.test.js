import sum from "../demo/sum.js";
import { expect, test, describe } from "@jest/globals";

describe("Testing sum function", () => {
  test("adds positive numbers", () => {
    expect(sum(2, 3)).toBe(5);
  });

  test("adds negative numbers", () => {
    expect(sum(-2, -3)).toBe(-5);
  });

  test("adds a positive and a negative number", () => {
    expect(sum(5, -2)).toBe(3);
  });

  test("adds zero", () => {
    expect(sum(4, 0)).toBe(4);
  });
});