import type * as PIXI from "pixi.js-legacy";
import { collectDrawableObjects } from "../scene/collectDisplayObjects";
import { getDrawableMeta, type DrawableMeta } from "../scene/metadata";
import { toCanvasKitColor } from "../utils/color";
import { pixiMatrixToSkiaMatrix } from "../utils/matrix";

export class SkiaRenderer {
  private readonly CanvasKit: any;
  private readonly surface: any;
  private readonly imageCache = new Map<string, any>();

  constructor(CanvasKit: any, canvas: HTMLCanvasElement) {
    this.CanvasKit = CanvasKit;

    const surface = CanvasKit.MakeCanvasSurface(canvas);

    if (!surface) {
      throw new Error("Could not create CanvasKit surface.");
    }

    this.surface = surface;
  }

  async render(container: PIXI.Container) {
    await this.preloadImages(container);

    const canvas = this.surface.getCanvas();
    canvas.clear(this.CanvasKit.Color(255, 255, 255, 1));

    collectDrawableObjects(container).forEach((object) => {
      const meta = getDrawableMeta(object);

      if (!meta) {
        return;
      }

      canvas.save();
      canvas.concat(pixiMatrixToSkiaMatrix(object.worldTransform));
      this.drawMeta(canvas, meta);
      canvas.restore();
    });

    this.surface.flush();
  }

  private drawMeta(canvas: any, meta: DrawableMeta) {
    if (meta.kind === "rect") {
      this.drawRect(canvas, meta);
      return;
    }

    if (meta.kind === "ellipse") {
      this.drawEllipse(canvas, meta);
      return;
    }

    if (meta.kind === "line") {
      this.drawLine(canvas, meta);
      return;
    }

    if (meta.kind === "polygon") {
      this.drawPolygon(canvas, meta);
      return;
    }

    this.drawSprite(canvas, meta);
  }

  private async preloadImages(container: PIXI.Container) {
    const objects = collectDrawableObjects(container);

    await Promise.all(
      objects.map(async (object) => {
        const meta = getDrawableMeta(object);

        if (!meta || meta.kind !== "sprite" || this.imageCache.has(meta.src)) {
          return;
        }

        const response = await fetch(meta.src);
        const buffer = await response.arrayBuffer();
        const image = this.CanvasKit.MakeImageFromEncoded(
          new Uint8Array(buffer),
        );

        this.imageCache.set(meta.src, image);
      }),
    );
  }

  private drawRect(canvas: any, meta: Extract<DrawableMeta, { kind: "rect" }>) {
    const paint = new this.CanvasKit.Paint();

    paint.setAntiAlias(true);
    paint.setStyle(this.CanvasKit.PaintStyle.Fill);
    paint.setColor(toCanvasKitColor(this.CanvasKit, meta.fill));

    canvas.drawRect(
      this.CanvasKit.XYWHRect(meta.x, meta.y, meta.width, meta.height),
      paint,
    );

    paint.delete();
  }

  private drawEllipse(
    canvas: any,
    meta: Extract<DrawableMeta, { kind: "ellipse" }>,
  ) {
    const paint = new this.CanvasKit.Paint();

    paint.setAntiAlias(true);
    paint.setStyle(this.CanvasKit.PaintStyle.Fill);
    paint.setColor(toCanvasKitColor(this.CanvasKit, meta.fill));

    canvas.drawOval(
      this.CanvasKit.XYWHRect(
        meta.x - meta.radiusX,
        meta.y - meta.radiusY,
        meta.radiusX * 2,
        meta.radiusY * 2,
      ),
      paint,
    );

    paint.delete();
  }

  private drawLine(canvas: any, meta: Extract<DrawableMeta, { kind: "line" }>) {
    const paint = new this.CanvasKit.Paint();
    const path = this.createPath(meta.points, false);

    paint.setAntiAlias(true);
    paint.setStyle(this.CanvasKit.PaintStyle.Stroke);
    paint.setStrokeWidth(meta.lineWidth);
    paint.setColor(toCanvasKitColor(this.CanvasKit, meta.stroke));

    canvas.drawPath(path, paint);

    path.delete();
    paint.delete();
  }

  private drawPolygon(
    canvas: any,
    meta: Extract<DrawableMeta, { kind: "polygon" }>,
  ) {
    const paint = new this.CanvasKit.Paint();
    const path = this.createPath(meta.points, true);

    paint.setAntiAlias(true);
    paint.setStyle(this.CanvasKit.PaintStyle.Fill);
    paint.setColor(toCanvasKitColor(this.CanvasKit, meta.fill));

    canvas.drawPath(path, paint);

    path.delete();
    paint.delete();
  }

  private drawSprite(
    canvas: any,
    meta: Extract<DrawableMeta, { kind: "sprite" }>,
  ) {
    const image = this.imageCache.get(meta.src);

    if (!image) {
      return;
    }

    const paint = new this.CanvasKit.Paint();

    paint.setAntiAlias(true);

    canvas.drawImageRect(
      image,
      this.CanvasKit.XYWHRect(0, 0, image.width(), image.height()),
      this.CanvasKit.XYWHRect(meta.x, meta.y, meta.width, meta.height),
      paint,
    );

    paint.delete();
  }

  private createPath(
    points: Array<{ x: number; y: number }>,
    closePath: boolean,
  ) {
    const path = new this.CanvasKit.Path();
    const [firstPoint, ...restPoints] = points;

    path.moveTo(firstPoint.x, firstPoint.y);

    restPoints.forEach((point) => {
      path.lineTo(point.x, point.y);
    });

    if (closePath) {
      path.close();
    }

    return path;
  }
}
