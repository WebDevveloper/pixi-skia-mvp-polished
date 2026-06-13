import * as PIXI from "pixi.js-legacy";
import {
  createEllipse,
  createLine,
  createPolygonShape,
  createRect,
  createSprite,
} from "./factories";
import { setPointerHandler } from "./metadata";

export const sampleImageSrc = "/assets/sample-image.png";

type SampleSceneOptions = {
  onLog: (message: string) => void;
};

export async function createSampleScene({ onLog }: SampleSceneOptions) {
  const mainContainer = new PIXI.Container();
  const subContainer = new PIXI.Container();
  const texture = await PIXI.Assets.load(sampleImageSrc);

  const sprite = createSprite({
    texture,
    src: sampleImageSrc,
    x: 170,
    y: 150,
    width: 120,
    height: 70,
  });

  const ellipse = createEllipse({
    x: 0,
    y: 0,
    radiusX: 72,
    radiusY: 36,
    fill: "#f97316",
  });

  ellipse.position.set(250, 120);
  ellipse.angle = 30;

  setPointerHandler(ellipse, "pointerdown", () => {
    onLog("ellipse pointerdown");
  });

  const rect = createRect({
    x: -42,
    y: -50,
    width: 84,
    height: 100,
    fill: "#2563eb",
  });

  rect.position.set(165, 105);
  rect.angle = 15;
  rect.scale.set(1.1, 1.35);

  setPointerHandler(rect, "pointerup", () => {
    onLog("rect pointerup");
  });

  const polygon = createPolygonShape({
    points: [
      { x: 0, y: -40 },
      { x: 42, y: 0 },
      { x: 0, y: 44 },
      { x: -42, y: 0 },
    ],
    fill: "#22c55e",
  });

  polygon.position.set(210, 260);
  polygon.angle = 10;

  setPointerHandler(polygon, "pointerdown", () => {
    onLog("drawShape polygon pointerdown");
  });

  const darkLine = createLine({
    points: [
      { x: 0, y: 0 },
      { x: 160, y: 100 },
    ],
    stroke: "#111827",
    lineWidth: 8,
  });

  darkLine.angle = -20;

  const yellowLine = createLine({
    points: [
      { x: 0, y: 70 },
      { x: 160, y: -30 },
    ],
    stroke: "#eab308",
    lineWidth: 8,
  });

  yellowLine.angle = 20;

  subContainer.position.set(90, 60);
  subContainer.addChild(darkLine, yellowLine);

  mainContainer.addChild(sprite, subContainer, ellipse, polygon, rect);

  return mainContainer;
}
