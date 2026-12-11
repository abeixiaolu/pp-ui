import { Avatar, AvatarFallback, IconSlot } from "@palmpay/ui";

export default function AvatarFallbackIconDemo() {
  return (
    <div className="flex items-center gap-3">
      {
        // demo-code-start
        <Avatar>
          <AvatarFallback aria-label="系统账号">
            <IconSlot name="info" />
          </AvatarFallback>
        </Avatar>
        // demo-code-end
      }
    </div>
  );
}
