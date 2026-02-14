import {
  normalizeText,
  compareWords,
  compareSentence,
} from "../text-comparison";

describe("normalizeText", () => {
  it("converts to lowercase and removes punctuation", () => {
    expect(normalizeText("Hello, World!")).toBe("hello world");
  });

  it("trims and collapses spaces", () => {
    expect(normalizeText("  hello   world  ")).toBe("hello world");
  });
});

describe("compareWords", () => {
  it("matches exact words", () => {
    expect(compareWords("hello", "hello")).toBe(true);
  });

  it("is case insensitive", () => {
    expect(compareWords("Hello", "hello")).toBe(true);
  });

  it("ignores punctuation", () => {
    expect(compareWords("hello!", "hello")).toBe(true);
  });

  it("rejects wrong words", () => {
    expect(compareWords("helo", "hello")).toBe(false);
  });
});

describe("compareSentence", () => {
  it("scores a perfect match", () => {
    const result = compareSentence(
      "The cat sits on the mat",
      "The cat sits on the mat"
    );
    expect(result.score).toBe(6);
    expect(result.total).toBe(6);
    expect(result.errors).toHaveLength(0);
  });

  it("is case insensitive", () => {
    const result = compareSentence("the CAT SITS", "The cat sits");
    expect(result.score).toBe(3);
    expect(result.errors).toHaveLength(0);
  });

  it("detects wrong words", () => {
    const result = compareSentence(
      "The dog sits on the mat",
      "The cat sits on the mat"
    );
    expect(result.score).toBe(5);
    expect(result.errors).toHaveLength(1);
    expect(result.errors[0]).toEqual({
      index: 1,
      expected: "cat",
      actual: "dog",
    });
  });

  it("handles missing words", () => {
    const result = compareSentence("The cat", "The cat sits");
    expect(result.score).toBe(2);
    expect(result.total).toBe(3);
    expect(result.errors[0]).toEqual({
      index: 2,
      expected: "sits",
      actual: null,
    });
  });

  it("handles extra words", () => {
    const result = compareSentence(
      "The cat sits here now",
      "The cat sits"
    );
    expect(result.score).toBe(3);
    expect(result.errors).toHaveLength(2);
  });
});
