import type { ComponentPropsWithoutRef } from "react";
import { forwardRef } from "react";
import { cn } from "../../lib/cn";
import { cardVariants } from "./theme";

export interface CardProps extends ComponentPropsWithoutRef<"div"> {}

export const Card = forwardRef<HTMLDivElement, CardProps>(function Card(
  { className, ...props },
  ref
) {
  const styles = cardVariants();
  return <div ref={ref} className={cn(styles.root(), className)} {...props} />;
});

export interface CardHeaderProps extends ComponentPropsWithoutRef<"div"> {}

export const CardHeader = forwardRef<HTMLDivElement, CardHeaderProps>(function CardHeader(
  { className, ...props },
  ref
) {
  const styles = cardVariants();
  return <div ref={ref} className={cn(styles.header(), className)} {...props} />;
});

export interface CardTitleProps extends ComponentPropsWithoutRef<"h3"> {}

export const CardTitle = forwardRef<HTMLHeadingElement, CardTitleProps>(function CardTitle(
  { className, children, ...props },
  ref
) {
  const styles = cardVariants();
  return (
    <h3 ref={ref} className={cn(styles.title(), className)} {...props}>
      {children}
    </h3>
  );
});

export interface CardDescriptionProps extends ComponentPropsWithoutRef<"p"> {}

export const CardDescription = forwardRef<HTMLParagraphElement, CardDescriptionProps>(
  function CardDescription({ className, ...props }, ref) {
    const styles = cardVariants();
    return <p ref={ref} className={cn(styles.description(), className)} {...props} />;
  }
);

export interface CardContentProps extends ComponentPropsWithoutRef<"div"> {}

export const CardContent = forwardRef<HTMLDivElement, CardContentProps>(function CardContent(
  { className, ...props },
  ref
) {
  const styles = cardVariants();
  return <div ref={ref} className={cn(styles.content(), className)} {...props} />;
});

export interface CardFooterProps extends ComponentPropsWithoutRef<"div"> {}

export const CardFooter = forwardRef<HTMLDivElement, CardFooterProps>(function CardFooter(
  { className, ...props },
  ref
) {
  const styles = cardVariants();
  return <div ref={ref} className={cn(styles.footer(), className)} {...props} />;
});
