import { describe, expect, it } from "vitest";
import { boardText, drawWord } from "@/lib/led-font";
import { storySteps } from "@/lib/project";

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

describe("project story", () => {
  const texts = { problem: "a", solution: "b", challenges: null, outcome: "c" };
  it("gives each part its picture, and repeats the last one", () => {
    expect(storySteps({ ...texts, images: [1, 2, 3] }).map(({ title, image }) => [title, image])).toEqual([["The problem", 1], ["The solution", 2], ["Outcome", 3]]);
    expect(storySteps({ ...texts, challenges: "d", images: [1, 2, 3] }).at(-1)?.image).toBe(3);
  });
  it("stays off without 3 parts and 3 pictures", () => {
    expect(storySteps({ ...texts, images: [1, 2] })).toEqual([]);
    expect(storySteps({ ...texts, outcome: null, images: [1, 2, 3] })).toEqual([]);
  });
});
