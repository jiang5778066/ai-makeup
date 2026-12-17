import { describe, expect, it, vi } from "vitest";
import { buildMakeupDrawPlan, renderMakeup } from "./virtual-renderer";

describe("virtual makeup renderer", () => {
  it("draws only enabled layers in the stable face-safe order", () => {
    const plan = buildMakeupDrawPlan({
      lipstick: {
        enabled: true,
        presetId: "classic-red",
        color: "#c93445",
        intensity: 70
      },
      foundation: {
        enabled: true,
        presetId: "natural",
        color: "#d8a47f",
        intensity: 35
      },
      blush: {
        enabled: false,
        presetId: "soft-rose",
        color: "#d77b83",
        intensity: 50
      }
    });

    expect(plan.map((item) => item.part)).toEqual(["foundation", "lipstick"]);
  });
});

describe("睫毛沿上眼睑绘制", () => {
  function preview(presetId: string, intensity = 60, width = 500) {
    const landmarks = Array.from({ length: 468 }, () => ({ x: 0, y: 0 }));
    for (const [eye, indices] of [[33, 246, 161, 160, 159, 158, 157, 173, 133], [362, 398, 384, 385, 386, 387, 388, 466, 263]].entries()) {
      indices.forEach((index, i) => { landmarks[index] = { x: .2 + eye * .4 + i * .02, y: .4 }; });
    }
    const context = { save: vi.fn(), restore: vi.fn(), beginPath: vi.fn(), moveTo: vi.fn(), quadraticCurveTo: vi.fn(), fill: vi.fn() };
    const layer = { enabled: true, presetId, color: "#72402d", intensity };
    renderMakeup(context as unknown as CanvasRenderingContext2D, landmarks, { mascara: layer }, width, 500);
    return context;
  }

  it("浓密增加根数，纤长增加长度，强度为零时不绘制", () => {
    const natural = preview("natural");
    expect(natural.fill).toHaveBeenCalledTimes(48);
    expect(preview("volumizing").fill.mock.calls.length).toBeGreaterThan(natural.fill.mock.calls.length);
    expect(preview("lengthening").quadraticCurveTo.mock.calls[20][3]).toBeLessThan(natural.quadraticCurveTo.mock.calls[20][3]);
    expect(preview("natural", 0).fill).not.toHaveBeenCalled();
    expect(preview("natural", 60, 0).fill).not.toHaveBeenCalled();
  });
});
