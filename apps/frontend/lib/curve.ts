import type { Point } from "@/types/feature";

// Control points for the cubic bezier
const P0: Point = { x: 5, y: 18 };
const P1: Point = { x: 35, y: 8 };
const P2: Point = { x: 65, y: 55 };
const P3: Point = { x: 95, y: 82 };

export function getCurvePoint(t: number): Point {
  const mt = 1 - t;
  return {
    x:
      mt * mt * mt * P0.x +
      3 * mt * mt * t * P1.x +
      3 * mt * t * t * P2.x +
      t * t * t * P3.x,
    y:
      mt * mt * mt * P0.y +
      3 * mt * mt * t * P1.y +
      3 * mt * t * t * P2.y +
      t * t * t * P3.y,
  };
}

export function getCurveTangent(t: number): Point {
  const mt = 1 - t;
  return {
    x:
      3 * mt * mt * (P1.x - P0.x) +
      6 * mt * t * (P2.x - P1.x) +
      3 * t * t * (P3.x - P2.x),
    y:
      3 * mt * mt * (P1.y - P0.y) +
      6 * mt * t * (P2.y - P1.y) +
      3 * t * t * (P3.y - P2.y),
  };
}

export const PATH_D = "M 5,18 C 35,8 65,55 95,82";

// t-positions along the curve for each feature
export const FEATURE_T_POSITIONS = [0.12, 0.48, 0.78];
