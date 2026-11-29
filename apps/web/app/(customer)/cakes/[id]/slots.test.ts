import { describe, expect, it } from "vitest";
import { pickerSlots } from "./slots";

const id = (n: number) => `10000000-0000-4000-8000-00000000000${n}`;

describe("pickerSlots", () => {
  it("shows available and full times, hides too-soon and closed ones", () => {
    expect(
      pickerSlots({
        date: "2026-12-03",
        dayStatus: "open",
        slots: [
          { pickupTimeId: id(1), startTime: "10:00", status: "too_soon" },
          { pickupTimeId: id(2), startTime: "12:00", status: "available" },
          { pickupTimeId: id(3), startTime: "14:00", status: "full" },
        ],
      }),
    ).toEqual([
      { time: "12:00", full: false },
      { time: "14:00", full: true },
    ]);
  });

  it("shows nothing on a closed day", () => {
    expect(
      pickerSlots({
        date: "2026-12-05",
        dayStatus: "closed",
        slots: [{ pickupTimeId: id(1), startTime: "10:00", status: "closed" }],
      }),
    ).toEqual([]);
  });
});
