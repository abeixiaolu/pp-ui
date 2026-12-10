import type { ComponentPropsWithoutRef } from "react";
import { forwardRef } from "react";
import { useShape } from "../../config/config-provider";
import { cn } from "../../lib/cn";
import { getShapeRoles } from "../../lib/shape";
import { cardVariants, type CardVariants } from "./theme";

export type CardVariant = NonNullable<CardVariants["variant"]>;

export interface CardProps extends ComponentPropsWithoutRef<"div">, CardVariants {
  /**
   * Visual surface variant of the card.
   * @zh 卡片的视觉表面变体。
   * @default "outline"
   */
  variant?: CardVariant;
}

export const Card = forwardRef<HTMLDivElement, CardProps>(function Card(
  { variant = "outline", className, ...props },
  ref
) {
  const shape = useShape();
  const styles = cardVariants({ variant });
  return (
    <div
      ref={ref}
      data-slot="card"
      data-variant={variant}
      className={cn(styles.root(), getShapeRoles(shape).surfaceClass, className)}
      {...props}
    />
  );
});

Card.displayName = "Card";

export interface CardHeaderProps extends ComponentPropsWithoutRef<"div"> {}

export const CardHeader = forwardRef<HTMLDivElement, CardHeaderProps>(function CardHeader(
  { className, ...props },
  ref
) {
  const styles = cardVariants();
  return (
    <div ref={ref} data-slot="card-header" className={cn(styles.header(), className)} {...props} />
  );
});

CardHeader.displayName = "CardHeader";

export interface CardTitleProps extends ComponentPropsWithoutRef<"h3"> {}

export const CardTitle = forwardRef<HTMLHeadingElement, CardTitleProps>(function CardTitle(
  { className, children, ...props },
  ref
) {
  const styles = cardVariants();
  return (
    <h3 ref={ref} data-slot="card-title" className={cn(styles.title(), className)} {...props}>
      {children}
    </h3>
  );
});

CardTitle.displayName = "CardTitle";

export interface CardDescriptionProps extends ComponentPropsWithoutRef<"p"> {}

export const CardDescription = forwardRef<HTMLParagraphElement, CardDescriptionProps>(
  function CardDescription({ className, ...props }, ref) {
    const styles = cardVariants();
    return (
      <p
        ref={ref}
        data-slot="card-description"
        className={cn(styles.description(), className)}
        {...props}
      />
    );
  }
);

CardDescription.displayName = "CardDescription";

export interface CardContentProps extends ComponentPropsWithoutRef<"div"> {}

export const CardContent = forwardRef<HTMLDivElement, CardContentProps>(function CardContent(
  { className, ...props },
  ref
) {
  const styles = cardVariants();
  return (
    <div
      ref={ref}
      data-slot="card-content"
      className={cn(styles.content(), className)}
      {...props}
    />
  );
});

CardContent.displayName = "CardContent";

export interface CardFooterProps extends ComponentPropsWithoutRef<"div"> {}

export const CardFooter = forwardRef<HTMLDivElement, CardFooterProps>(function CardFooter(
  { className, ...props },
  ref
) {
  const styles = cardVariants();
  return (
    <div ref={ref} data-slot="card-footer" className={cn(styles.footer(), className)} {...props} />
  );
});

CardFooter.displayName = "CardFooter";
