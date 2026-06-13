import type * as PIXI from "pixi.js-legacy";
import {
  createEllipse,
  createLine,
  createPolygonShape,
  createRect,
} from "./factories";
import { setPointerHandler } from "./metadata";

const colors = [
  "#ef4444",
  "#f97316",
  "#eab308",
  "#22c55e",
  "#06b6d4",
  "#2563eb",
  "#8b5cf6",
];

type RandomShapeOptions = {
  onLog: (message: string) => void;
};

function randomBetween(min: number, max: number) {
  return min + Math.random() * (max - min);
}

function randomColor() {
  return colors[Math.floor(Math.random() * colors.length)];
}

export function createRandomShape({ onLog }: RandomShapeOptions) {
  const type = Math.floor(Math.random() * 4);
  let object: PIXI.DisplayObject;

  if (type === 0) {
    object = createRect({
      x: -25,
      y: -25,
      width: randomBetween(45, 90),
      height: randomBetween(35, 90),
      fill: randomColor(),
    });
  } else if (type === 1) {
    object = createEllipse({
      x: 0,
      y: 0,
      radiusX: randomBetween(25, 55),
      radiusY: randomBetween(18, 45),
      fill: randomColor(),
    });
  } else if (type === 2) {
    object = createPolygonShape({
      points: [
        { x: 0, y: -35 },
        { x: 38, y: 0 },
        { x: 10, y: 38 },
        { x: -34, y: 24 },
        { x: -28, y: -18 },
      ],
      fill: randomColor(),
    });
  } else {
    object = createLine({
      points: [
        { x: 0, y: 0 },
        { x: randomBetween(60, 160), y: randomBetween(-70, 90) },
      ],
      stroke: randomColor(),
      lineWidth: randomBetween(4, 12),
    });
  }

  object.position.set(randomBetween(80, 430), randomBetween(70, 300));
  object.angle = randomBetween(-50, 50);
  object.scale.set(randomBetween(0.75, 1.4), randomBetween(0.75, 1.4));

  setPointerHandler(object, "pointerdown", () => {
    onLog("random object pointerdown");
  });

  setPointerHandler(object, "pointerup", () => {
    onLog("random object pointerup");
  });

  return object;
}
