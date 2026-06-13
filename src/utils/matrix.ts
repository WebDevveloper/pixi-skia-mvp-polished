import type * as PIXI from "pixi.js-legacy";

export type Point = { x: number; y: number };

export function applyMatrix(matrix: PIXI.Matrix, point: Point): Point {
  return {
    x: matrix.a * point.x + matrix.c * point.y + matrix.tx,
    y: matrix.b * point.x + matrix.d * point.y + matrix.ty,
  };
}

export function applyInverseMatrix(matrix: PIXI.Matrix, point: Point): Point | null {
  const determinant = matrix.a * matrix.d - matrix.b * matrix.c;

  if (Math.abs(determinant) < 0.000001) {
    return null;
  }

  const x = point.x - matrix.tx;
  const y = point.y - matrix.ty;

  return {
    x: (matrix.d * x - matrix.c * y) / determinant,
    y: (-matrix.b * x + matrix.a * y) / determinant,
  };
}

export function pixiMatrixToSkiaMatrix(matrix: PIXI.Matrix) {
  return [matrix.a, matrix.c, matrix.tx, matrix.b, matrix.d, matrix.ty, 0, 0, 1];
}
