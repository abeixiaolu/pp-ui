import type { ComponentShape } from "../config/config-provider";

export interface ShapeRoles {
  variant: ComponentShape;
  itemRadius: number;
  inputRadius: number;
  containerRadius: number;
  mergedRadius: number;
  chipClass: string;
  inputClass: string;
  itemClass: string;
  containerClass: string;
}

export function nestedRadius(outerRadius: number, inset: number, borderWidth = 0) {
  return Math.max(0, outerRadius - inset - borderWidth);
}

export const shapeMap: Record<ComponentShape, ShapeRoles> = {
  sharp: {
    variant: "sharp",
    itemRadius: 0,
    inputRadius: 0,
    containerRadius: 0,
    mergedRadius: 0,
    chipClass: "rounded-none",
    inputClass: "rounded-none",
    itemClass: "rounded-none",
    containerClass: "rounded-none",
  },
  default: {
    variant: "default",
    itemRadius: 4,
    inputRadius: 6,
    containerRadius: 10,
    mergedRadius: 4,
    chipClass: "rounded-pp-xs",
    inputClass: "rounded-pp-sm",
    itemClass: "rounded-pp-xs",
    containerClass: "rounded-pp-lg",
  },
  pill: {
    variant: "pill",
    itemRadius: 20,
    inputRadius: 20,
    containerRadius: 24,
    mergedRadius: 16,
    chipClass: "rounded-full",
    inputClass: "rounded-[20px]",
    itemClass: "rounded-[20px]",
    containerClass: "rounded-[24px]",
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
