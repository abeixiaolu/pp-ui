"use client"

import { useTheme } from "next-themes"
import { Toaster as Sonner, type ToasterProps } from "sonner"

import { IconSlot } from "../config/icon-context"

const Toaster = ({ ...props }: ToasterProps) => {
  const { theme = "system" } = useTheme()

  return (
    <Sonner
      theme={theme as ToasterProps["theme"]}
      className="toaster group"
      icons={{
        success: (
          <IconSlot name="success" className="size-4" />
        ),
        info: (
          <IconSlot name="info" className="size-4" />
        ),
        warning: (
          <IconSlot name="warning" className="size-4" />
        ),
        error: (
          <IconSlot name="error" className="size-4" />
        ),
        loading: (
          <IconSlot name="spinner" className="size-4 animate-spin" />
        ),
      }}
      style={
        {
          "--normal-bg": "var(--popover)",
          "--normal-text": "var(--popover-foreground)",
          "--normal-border": "var(--border)",
          "--border-radius": "var(--radius)",
        } as React.CSSProperties
      }
      toastOptions={{
        classNames: {
          toast: "rounded-2xl",
        },
      }}
      {...props}
    />
  )
}

export { Toaster }
