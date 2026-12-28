/** Capital letters for the LED board, 5 lights wide and 7 high. Each number is one column, and each bit in it is one light, from the top. */
const letters: Record<string, number[]> = {
  A: [126, 9, 9, 9, 126], B: [127, 73, 73, 73, 54], C: [62, 65, 65, 65, 34], D: [127, 65, 65, 65, 62],
  E: [127, 73, 73, 73, 65], F: [127, 9, 9, 9, 1], G: [62, 65, 73, 73, 58], H: [127, 8, 8, 8, 127],
  I: [0, 65, 127, 65, 0], J: [32, 64, 65, 63, 1], K: [127, 8, 20, 34, 65], L: [127, 64, 64, 64, 64],
  M: [127, 2, 12, 2, 127], N: [127, 2, 12, 16, 127], O: [62, 65, 65, 65, 62], P: [127, 9, 9, 9, 6],
  Q: [62, 65, 81, 33, 94], R: [127, 9, 25, 41, 70], S: [70, 73, 73, 73, 49], T: [1, 1, 127, 1, 1],
  U: [63, 64, 64, 64, 63], V: [31, 32, 64, 32, 31], W: [127, 32, 24, 32, 127], X: [99, 20, 8, 20, 99],
  Y: [3, 4, 120, 4, 3], Z: [97, 81, 73, 69, 67],
};

/** What the board can show: capital letters without accents, and nothing in brackets. "Bisaya (conversational)" becomes "BISAYA". */
export function boardText(text: string) {
  return text.replace(/\(.*?\)/g, "").normalize("NFKD").toUpperCase().replace(/[^A-Z ]/g, "").trim();
}

/** The columns of a word in the middle of the board, two lights down from the top. */
export function drawWord(word: string, columns: number): number[] {
  const board = Array.from({ length: columns }, () => 0);
  const start = Math.floor((columns - (word.length * 6 - 1)) / 2);
  Array.from(word).forEach((letter, i) =>
    letters[letter]?.forEach((column, x) => {
      const at = start + i * 6 + x;
      if (at >= 0 && at < columns) board[at] = column << 2;
    }),
  );
  return board;
}
