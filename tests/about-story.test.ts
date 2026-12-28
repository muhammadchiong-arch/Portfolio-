import { describe, expect, it } from "vitest";
import { boardText, drawWord } from "@/lib/led-font";

describe("LED board", () => {
  it("shows only what the board can draw", () => {
    expect(boardText("Bisaya (conversational)")).toBe("BISAYA");
    expect(boardText("Español")).toBe("ESPANOL");
  });
  it("puts a word in the middle", () => {
    const board = drawWord("I", 9);
    expect(board).toHaveLength(9);
    expect(board.map((column) => column > 0)).toEqual([false, false, false, true, true, true, false, false, false]);
  });
});
