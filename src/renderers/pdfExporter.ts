import type * as PIXI from "pixi.js-legacy";
import { PDFDocument, degrees, rgb } from "pdf-lib";
import { collectDrawableObjects } from "../scene/collectDisplayObjects";
import { getDrawableMeta, type DrawableMeta } from "../scene/metadata";
import { hexToRgba } from "../utils/color";
import { applyMatrix, type Point } from "../utils/matrix";

const width = 520;
const height = 360;

function toPdfPoint(point: Point): Point {
  return {
    x: point.x,
    y: height - point.y,
  };
}

function colorToRgb(color: string) {
  const rgba = hexToRgba(color);

  return rgb(rgba.r, rgba.g, rgba.b);
}

function buildSvgPath(points: Point[]) {
  const [firstPoint, ...restPoints] = points;

  return [
    `M ${firstPoint.x.toFixed(2)} ${firstPoint.y.toFixed(2)}`,
    ...restPoints.map((point) => (
      `L ${point.x.toFixed(2)} ${point.y.toFixed(2)}`
    )),
    "Z",
  ].join(" ");
}

function transformToScreenPoint(object: PIXI.DisplayObject, point: Point) {
  return applyMatrix(object.worldTransform, point);
}

function transformToPdfPoint(object: PIXI.DisplayObject, point: Point) {
  return toPdfPoint(transformToScreenPoint(object, point));
}

function drawSvgPathOnPdfPage(
  page: ReturnType<PDFDocument["addPage"]>,
  path: string,
  color: string,
) {
  // drawSvgPath работает в SVG-координатах. Смещение по y на высоту страницы
  // даёт тот же visual space, что и в canvas: (0, 0) сверху слева.
  page.drawSvgPath(path, {
    x: 0,
    y: height,
    color: colorToRgb(color),
  });
}

function drawPdfRect(
  page: ReturnType<PDFDocument["addPage"]>,
  object: PIXI.DisplayObject,
  meta: Extract<DrawableMeta, { kind: "rect" }>,
) {
  const points = [
    transformToScreenPoint(object, { x: meta.x, y: meta.y }),
    transformToScreenPoint(object, { x: meta.x + meta.width, y: meta.y }),
    transformToScreenPoint(object, {
      x: meta.x + meta.width,
      y: meta.y + meta.height,
    }),
    transformToScreenPoint(object, { x: meta.x, y: meta.y + meta.height }),
  ];

  drawSvgPathOnPdfPage(page, buildSvgPath(points), meta.fill);
}

function drawPdfEllipse(
  page: ReturnType<PDFDocument["addPage"]>,
  object: PIXI.DisplayObject,
  meta: Extract<DrawableMeta, { kind: "ellipse" }>,
) {
  const points: Point[] = [];

  for (let i = 0; i < 64; i += 1) {
    const angle = (Math.PI * 2 * i) / 64;

    points.push(
      transformToScreenPoint(object, {
        x: meta.x + Math.cos(angle) * meta.radiusX,
        y: meta.y + Math.sin(angle) * meta.radiusY,
      }),
    );
  }

  drawSvgPathOnPdfPage(page, buildSvgPath(points), meta.fill);
}

function drawPdfPolygon(
  page: ReturnType<PDFDocument["addPage"]>,
  object: PIXI.DisplayObject,
  meta: Extract<DrawableMeta, { kind: "polygon" }>,
) {
  const points = meta.points.map((point) => (
    transformToScreenPoint(object, point)
  ));

  drawSvgPathOnPdfPage(page, buildSvgPath(points), meta.fill);
}

function drawPdfLine(
  page: ReturnType<PDFDocument["addPage"]>,
  object: PIXI.DisplayObject,
  meta: Extract<DrawableMeta, { kind: "line" }>,
) {
  for (let i = 0; i < meta.points.length - 1; i += 1) {
    page.drawLine({
      start: transformToPdfPoint(object, meta.points[i]),
      end: transformToPdfPoint(object, meta.points[i + 1]),
      thickness: meta.lineWidth,
      color: colorToRgb(meta.stroke),
    });
  }
}

async function drawPdfSprite(
  pdfDoc: PDFDocument,
  page: ReturnType<PDFDocument["addPage"]>,
  object: PIXI.DisplayObject,
  meta: Extract<DrawableMeta, { kind: "sprite" }>,
) {
  const response = await fetch(meta.src);
  const imageBytes = await response.arrayBuffer();
  const image = await pdfDoc.embedPng(imageBytes);

  const topLeft = transformToScreenPoint(object, {
    x: meta.x,
    y: meta.y,
  });

  const topRight = transformToScreenPoint(object, {
    x: meta.x + meta.width,
    y: meta.y,
  });

  const bottomLeft = transformToScreenPoint(object, {
    x: meta.x,
    y: meta.y + meta.height,
  });

  const drawWidth = Math.hypot(topRight.x - topLeft.x, topRight.y - topLeft.y);
  const drawHeight = Math.hypot(
    bottomLeft.x - topLeft.x,
    bottomLeft.y - topLeft.y,
  );

  const screenAngle = Math.atan2(topRight.y - topLeft.y, topRight.x - topLeft.x);
  const pdfAngle = -(screenAngle * 180) / Math.PI;
  const pdfBottomLeft = toPdfPoint(bottomLeft);

  page.drawImage(image, {
    x: pdfBottomLeft.x,
    y: pdfBottomLeft.y,
    width: drawWidth,
    height: drawHeight,
    rotate: degrees(pdfAngle),
  });
}

export async function exportContainerToVectorPdf(container: PIXI.Container) {
  const pdfDoc = await PDFDocument.create();
  const page = pdfDoc.addPage([width, height]);
  const objects = collectDrawableObjects(container);

  for (const object of objects) {
    const meta = getDrawableMeta(object);

    if (!meta) {
      continue;
    }

    if (meta.kind === "rect") {
      drawPdfRect(page, object, meta);
      continue;
    }

    if (meta.kind === "ellipse") {
      drawPdfEllipse(page, object, meta);
      continue;
    }

    if (meta.kind === "polygon") {
      drawPdfPolygon(page, object, meta);
      continue;
    }

    if (meta.kind === "line") {
      drawPdfLine(page, object, meta);
      continue;
    }

    await drawPdfSprite(pdfDoc, page, object, meta);
  }

  const pdfBytes = await pdfDoc.save();

  const pdfBuffer = new ArrayBuffer(pdfBytes.byteLength);
  new Uint8Array(pdfBuffer).set(pdfBytes);
  
  const blob = new Blob([pdfBuffer], {
    type: "application/pdf",
  });

  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");

  link.href = url;
  link.download = "pixi-skia-vector-export.pdf";
  link.click();

  URL.revokeObjectURL(url);
}
