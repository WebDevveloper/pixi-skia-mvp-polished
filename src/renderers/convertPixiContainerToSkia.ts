import type * as PIXI from "pixi.js-legacy";
import type { SkiaRenderer } from "./skiaRenderer";

export type ConvertPixiContainerToSkiaOptions = {
  container: PIXI.Container;
  renderer: SkiaRenderer;
};

/**
 * Конвертирует поддерживаемую часть Pixi-контейнера в команды CanvasKit.
 *
 * Сама работа по обходу детей, чтению worldTransform и отрисовке находится
 * в SkiaRenderer. Эта функция оставлена как понятная публичная точка входа:
 * снаружи ей передают настоящий PIXI.Container и renderer второго canvas.
 */
export async function convertPixiContainerToSkia({
  container,
  renderer,
}: ConvertPixiContainerToSkiaOptions) {
  await renderer.render(container);
}
