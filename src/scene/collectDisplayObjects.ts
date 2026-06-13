import type * as PIXI from "pixi.js-legacy";
import { getDrawableMeta } from "./metadata";

export function collectDrawableObjects(container: PIXI.Container) {
  const objects: PIXI.DisplayObject[] = [];

  function walk(object: PIXI.DisplayObject) {
    if (!object.visible) {
      return;
    }

    if (getDrawableMeta(object)) {
      objects.push(object);
    }

    const maybeContainer = object as PIXI.Container;

    if (maybeContainer.children) {
      maybeContainer.children.forEach(walk);
    }
  }

  walk(container);

  return objects;
}
