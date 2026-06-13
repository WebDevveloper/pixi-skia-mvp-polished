import type * as PIXI from "pixi.js-legacy";

export type ScenePoint = {
  x: number;
  y: number;
};

export type DrawableMeta =
  | {
      kind: "rect";
      x: number;
      y: number;
      width: number;
      height: number;
      fill: string;
    }
  | {
      kind: "ellipse";
      x: number;
      y: number;
      radiusX: number;
      radiusY: number;
      fill: string;
    }
  | {
      kind: "line";
      points: ScenePoint[];
      stroke: string;
      lineWidth: number;
    }
  | {
      kind: "polygon";
      points: ScenePoint[];
      fill: string;
    }
  | {
      kind: "sprite";
      src: string;
      x: number;
      y: number;
      width: number;
      height: number;
    };

export type PointerEventName = "pointerdown" | "pointerup";

export const drawableMeta = new WeakMap<PIXI.DisplayObject, DrawableMeta>();

export const pointerHandlers = new WeakMap<
  PIXI.DisplayObject,
  Partial<Record<PointerEventName, () => void>>
>();

export function setDrawableMeta(
  object: PIXI.DisplayObject,
  meta: DrawableMeta,
) {
  drawableMeta.set(object, meta);
}

export function getDrawableMeta(object: PIXI.DisplayObject) {
  return drawableMeta.get(object);
}

export function setPointerHandler(
  object: PIXI.DisplayObject,
  eventName: PointerEventName,
  handler: () => void,
) {
  const currentHandlers = pointerHandlers.get(object) ?? {};

  pointerHandlers.set(object, {
    ...currentHandlers,
    [eventName]: handler,
  });

  object.on(eventName, handler);

  const interactiveObject = object as PIXI.DisplayObject & {
    eventMode?: string;
    cursor?: string;
  };

  interactiveObject.eventMode = "static";
  interactiveObject.cursor = "pointer";
}

export function getPointerHandler(
  object: PIXI.DisplayObject,
  eventName: PointerEventName,
) {
  return pointerHandlers.get(object)?.[eventName];
}
