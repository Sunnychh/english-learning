import { calculateSM2 } from "../spaced-repetition";

describe("calculateSM2", () => {
  it("sets interval to 1 day on first correct answer", () => {
    const result = calculateSM2({
      quality: 4,
      easeFactor: 2.5,
      interval: 0,
      repetitions: 0,
    });
    expect(result.interval).toBe(1);
    expect(result.repetitions).toBe(1);
  });

  it("sets interval to 6 days on second correct answer", () => {
    const result = calculateSM2({
      quality: 4,
      easeFactor: 2.5,
      interval: 1,
      repetitions: 1,
    });
    expect(result.interval).toBe(6);
    expect(result.repetitions).toBe(2);
  });

  it("multiplies interval by easeFactor on subsequent correct answers", () => {
    const result = calculateSM2({
      quality: 4,
      easeFactor: 2.5,
      interval: 6,
      repetitions: 2,
    });
    expect(result.interval).toBe(15); // 6 * 2.5 = 15
    expect(result.repetitions).toBe(3);
  });

  it("resets interval to 1 day on wrong answer", () => {
    const result = calculateSM2({
      quality: 2,
      easeFactor: 2.5,
      interval: 15,
      repetitions: 3,
    });
    expect(result.interval).toBe(1);
    expect(result.repetitions).toBe(0);
  });

  it("enforces minimum easeFactor of 1.3", () => {
    const result = calculateSM2({
      quality: 0,
      easeFactor: 1.3,
      interval: 1,
      repetitions: 1,
    });
    expect(result.easeFactor).toBe(1.3);
  });

  it("sets nextReviewAt in the future", () => {
    const before = new Date();
    const result = calculateSM2({
      quality: 4,
      easeFactor: 2.5,
      interval: 0,
      repetitions: 0,
    });
    expect(result.nextReviewAt.getTime()).toBeGreaterThan(before.getTime());
  });
});
