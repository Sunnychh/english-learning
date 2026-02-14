import { scoreTranslation } from "../translation-scorer";

describe("scoreTranslation", () => {
  it("scores a perfect match highly", () => {
    const result = scoreTranslation(
      "The cat sits on the comfortable mat",
      "The cat sits on the comfortable mat.",
      "comfortable"
    );
    expect(result.score).toBeGreaterThanOrEqual(90);
    expect(result.hasTargetWord).toBe(true);
    expect(result.missedKeywords).toHaveLength(0);
  });

  it("caps score at 40 when target word is missing", () => {
    const result = scoreTranslation(
      "The dog sits on the soft mat",
      "The cat sits on the comfortable mat.",
      "comfortable"
    );
    expect(result.score).toBeLessThanOrEqual(40);
    expect(result.hasTargetWord).toBe(false);
  });

  it("handles partial match", () => {
    const result = scoreTranslation(
      "I like comfortable chairs",
      "The comfortable chair is very expensive.",
      "comfortable"
    );
    expect(result.score).toBeGreaterThan(0);
    expect(result.score).toBeLessThan(100);
    expect(result.hasTargetWord).toBe(true);
    expect(result.matchedKeywords).toContain("comfortable");
  });

  it("is case insensitive", () => {
    const result = scoreTranslation(
      "COMFORTABLE chairs are EXPENSIVE",
      "Comfortable chairs are expensive.",
      "comfortable"
    );
    expect(result.hasTargetWord).toBe(true);
    expect(result.matchedKeywords).toContain("comfortable");
    expect(result.matchedKeywords).toContain("chairs");
    expect(result.matchedKeywords).toContain("expensive");
  });

  it("ignores stop words in scoring", () => {
    const result = scoreTranslation(
      "comfortable",
      "The comfortable mat is here.",
      "comfortable"
    );
    // "comfortable" and "mat" are keywords; only "comfortable" matched
    expect(result.hasTargetWord).toBe(true);
    expect(result.matchedKeywords).toContain("comfortable");
    expect(result.missedKeywords).toContain("mat");
  });

  it("returns appropriate feedback for low scores", () => {
    const result = scoreTranslation(
      "hello world",
      "The comfortable chair is very expensive.",
      "comfortable"
    );
    expect(result.hasTargetWord).toBe(false);
    expect(result.feedback).toContain("comfortable");
  });
});
