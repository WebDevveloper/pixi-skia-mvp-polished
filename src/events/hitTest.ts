import type * as PIXI from "pixi.js-legacy";
import { collectDrawableObjects } from "../scene/collectDisplayObjects";
import {
  getDrawableMeta,
  getPointerHandler,
  type PointerEventName,
} from "../scene/metadata";
import { applyInverseMatrix, type Point } from "../utils/matrix";

function distanceToSegment(point: Point, start: Point, end: Point) {
  const dx = end.x - start.x;
  const dy = end.y - start.y;
  const lengthSquared = dx * dx + dy * dy;

  if (lengthSquared === 0) {
    return Math.hypot(point.x - start.x, point.y - start.y);
  }

  const t = Math.max(
    0,
    Math.min(
      1,
      ((point.x - start.x) * dx + (point.y - start.y) * dy) / lengthSquared,
    ),
  );

  const projection = {
    x: start.x + t * dx,
    y: start.y + t * dy,
  };

  return Math.hypot(point.x - projection.x, point.y - projection.y);
}

function isPointInsidePolygon(point: Point, polygon: Point[]) {
  let inside = false;

  for (let i = 0, j = polygon.length - 1; i < polygon.length; j = i, i += 1) {
    const current = polygon[i];
    const previous = polygon[j];

    const intersects =
      current.y > point.y !== previous.y > point.y &&
      point.x <
        ((previous.x - current.x) * (point.y - current.y)) /
          (previous.y - current.y) +
          current.x;

    if (intersects) {
      inside = !inside;
    }
  }

  return inside;
}

function isLocalPointInsideObject(object: PIXI.DisplayObject, point: Point) {
  const meta = getDrawableMeta(object);

  if (!meta) {
    return false;
  }

  if (meta.kind === "rect" || meta.kind === "sprite") {
    return (
      point.x >= meta.x &&
      point.x <= meta.x + meta.width &&
      point.y >= meta.y &&
      point.y <= meta.y + meta.height
    );
  }

  if (meta.kind === "ellipse") {
    const normalizedX = (point.x - meta.x) / meta.radiusX;
    const normalizedY = (point.y - meta.y) / meta.radiusY;

    return normalizedX * normalizedX + normalizedY * normalizedY <= 1;
  }

  if (meta.kind === "polygon") {
    return isPointInsidePolygon(point, meta.points);
  }

  for (let i = 0; i < meta.points.length - 1; i += 1) {
    const distance = distanceToSegment(
      point,
      meta.points[i],
      meta.points[i + 1],
    );

    if (distance <= meta.lineWidth / 2 + 4) {
      return true;
    }
  }

  return false;
}

export function findTopHitObject(
  container: PIXI.Container,
  point: Point,
  eventName: PointerEventName,
) {
  const objects = collectDrawableObjects(container).reverse();

  return objects.find((object) => {
    if (!getPointerHandler(object, eventName)) {
      return false;
    }

    const localPoint = applyInverseMatrix(object.worldTransform, point);

    if (!localPoint) {
      return false;
    }

    return isLocalPointInsideObject(object, localPoint);
  });
}
