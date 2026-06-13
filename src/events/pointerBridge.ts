import type * as PIXI from "pixi.js-legacy";
import {
  getPointerHandler,
  type PointerEventName,
} from "../scene/metadata";
import { findTopHitObject } from "./hitTest";

type PointerBridgeOptions = {
  canvas: HTMLCanvasElement;
  getContainer: () => PIXI.Container | null;
};

export function attachSkiaPointerBridge({
  canvas,
  getContainer,
}: PointerBridgeOptions) {
  function handlePointer(event: PointerEvent, eventName: PointerEventName) {
    const container = getContainer();

    if (!container) {
      return;
    }

    const bounds = canvas.getBoundingClientRect();

    const point = {
      x: ((event.clientX - bounds.left) / bounds.width) * canvas.width,
      y: ((event.clientY - bounds.top) / bounds.height) * canvas.height,
    };

    const target = findTopHitObject(container, point, eventName);

    if (!target) {
      return;
    }

    getPointerHandler(target, eventName)?.();
  }

  canvas.addEventListener("pointerdown", (event) => {
    handlePointer(event, "pointerdown");
  });

  canvas.addEventListener("pointerup", (event) => {
    handlePointer(event, "pointerup");
  });
}
