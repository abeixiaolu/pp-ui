import { Avatar, AvatarFallback } from "@palmpay/ui";

export default function AvatarSizesDemo() {
  return (
    <div className="flex items-end gap-6">
      {
        // demo-code-start
        <>
          <div className="flex flex-col items-center gap-2 text-xs text-muted-foreground">
            <Avatar size="sm">
              <AvatarFallback>林</AvatarFallback>
            </Avatar>
            <span>sm · 24px</span>
          </div>
          <div className="flex flex-col items-center gap-2 text-xs text-muted-foreground">
            <Avatar>
              <AvatarFallback>林</AvatarFallback>
            </Avatar>
            <span>default · 32px</span>
          </div>
          <div className="flex flex-col items-center gap-2 text-xs text-muted-foreground">
            <Avatar size="lg">
              <AvatarFallback>林</AvatarFallback>
            </Avatar>
            <span>lg · 40px</span>
          </div>
        </>
        // demo-code-end
      }
    </div>
  );
}
