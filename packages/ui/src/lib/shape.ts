import type { ComponentShape } from "../config/config-provider";

export interface ShapeRoles {
  variant: ComponentShape;
  itemRadius: number;
  inputRadius: number;
  containerRadius: number;
  surfaceRadius: number;
  mergedRadius: number;
  chipClass: string;
  inputClass: string;
  itemClass: string;
  containerClass: string;
  surfaceClass: string;
  capsuleClass: string;
}

export function nestedRadius(outerRadius: number, inset: number, borderWidth = 0) {
  const raw = Math.max(0, outerRadius - inset - borderWidth);
  return raw > 0 && raw < 2 ? 0 : raw;
}

export const shapeMap: Record<ComponentShape, ShapeRoles> = {
  sharp: {
    variant: "sharp",
    itemRadius: 0,
    inputRadius: 0,
    containerRadius: 0,
    surfaceRadius: 0,
    mergedRadius: 0,
    chipClass: "rounded-none",
    inputClass: "rounded-none",
    itemClass: "rounded-none",
    containerClass: "rounded-none",
    surfaceClass: "rounded-none",
    capsuleClass: "rounded-none",
  },
  default: {
    variant: "default",
    itemRadius: 4,
    inputRadius: 6,
    containerRadius: 10,
    surfaceRadius: 12,
    mergedRadius: 4,
    chipClass: "rounded-pp-xs",
    inputClass: "rounded-pp-sm",
    itemClass: "rounded-pp-xs",
    containerClass: "rounded-pp-lg",
    surfaceClass: "rounded-pp-xl",
    capsuleClass: "rounded-pp-full",
  },
  pill: {
    variant: "pill",
    itemRadius: 20,
    inputRadius: 20,
    containerRadius: 24,
    surfaceRadius: 28,
    mergedRadius: 16,
    chipClass: "rounded-pp-full",
    inputClass: "rounded-pp-sm",
    itemClass: "rounded-pp-sm",
    containerClass: "rounded-pp-lg",
    surfaceClass: "rounded-pp-xl",
    capsuleClass: "rounded-pp-full",
  },
};

export function resolvePopupShape(shape: ComponentShape): ComponentShape {
  return shape === "sharp" ? "sharp" : "default";
}

export function getShapeRoles(shape: ComponentShape): ShapeRoles {
  return shapeMap[shape];
}

export function getPopupShapeRoles(shape: ComponentShape): ShapeRoles {
  return shapeMap[resolvePopupShape(shape)];
}
