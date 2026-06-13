import * as PIXI from "pixi.js-legacy";
import { hexToNumber } from "../utils/color";
import { setDrawableMeta, type ScenePoint } from "./metadata";

type RectOptions = {
  x: number;
  y: number;
  width: number;
  height: number;
  fill: string;
};

type EllipseOptions = {
  x: number;
  y: number;
  radiusX: number;
  radiusY: number;
  fill: string;
};

type LineOptions = {
  points: ScenePoint[];
  stroke: string;
  lineWidth: number;
};

type PolygonOptions = {
  points: ScenePoint[];
  fill: string;
};

type SpriteOptions = {
  texture: PIXI.Texture;
  src: string;
  x: number;
  y: number;
  width: number;
  height: number;
};

export function createRect(options: RectOptions) {
  const graphics = new PIXI.Graphics();

  graphics
    .beginFill(hexToNumber(options.fill))
    .drawRect(options.x, options.y, options.width, options.height)
    .endFill();

  graphics.hitArea = new PIXI.Rectangle(
    options.x,
    options.y,
    options.width,
    options.height,
  );

  setDrawableMeta(graphics, {
    kind: "rect",
    ...options,
  });

  return graphics;
}

export function createEllipse(options: EllipseOptions) {
  const graphics = new PIXI.Graphics();

  graphics
    .beginFill(hexToNumber(options.fill))
    .drawEllipse(options.x, options.y, options.radiusX, options.radiusY)
    .endFill();

  graphics.hitArea = new PIXI.Ellipse(
    options.x,
    options.y,
    options.radiusX,
    options.radiusY,
  );

  setDrawableMeta(graphics, {
    kind: "ellipse",
    ...options,
  });

  return graphics;
}

export function createLine(options: LineOptions) {
  const graphics = new PIXI.Graphics();
  const [firstPoint, ...restPoints] = options.points;

  graphics.lineStyle(options.lineWidth, hexToNumber(options.stroke), 1);
  graphics.moveTo(firstPoint.x, firstPoint.y);

  restPoints.forEach((point) => {
    graphics.lineTo(point.x, point.y);
  });

  setDrawableMeta(graphics, {
    kind: "line",
    ...options,
  });

  return graphics;
}

export function createPolygonShape(options: PolygonOptions) {
  const graphics = new PIXI.Graphics();
  const polygon = new PIXI.Polygon(
    options.points.flatMap((point) => [point.x, point.y]),
  );

  // Оставляем drawShape в поддерживаемом subset отдельно от rect/line,
  // чтобы было видно, как добавить ещё один тип Graphics-команды.
  graphics
    .beginFill(hexToNumber(options.fill))
    .drawShape(polygon)
    .endFill();

  graphics.hitArea = polygon;

  setDrawableMeta(graphics, {
    kind: "polygon",
    ...options,
  });

  return graphics;
}

export function createSprite(options: SpriteOptions) {
  const sprite = new PIXI.Sprite(options.texture);

  sprite.position.set(options.x, options.y);
  sprite.width = options.width;
  sprite.height = options.height;
  sprite.hitArea = new PIXI.Rectangle(0, 0, options.width, options.height);

  setDrawableMeta(sprite, {
    kind: "sprite",
    src: options.src,
    x: 0,
    y: 0,
    width: options.width,
    height: options.height,
  });

  return sprite;
}
