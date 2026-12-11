import { Avatar, AvatarBadge, AvatarFallback } from "@palmpay/ui";

export default function AvatarBadgeDemo() {
  return (
    <div className="flex items-center gap-3">
      {
        // demo-code-start
        <>
          <Avatar>
            <AvatarFallback>林</AvatarFallback>
            <AvatarBadge className="bg-success" aria-label="在线" />
          </Avatar>
          <Avatar>
            <AvatarFallback>陈</AvatarFallback>
            <AvatarBadge className="bg-warning" aria-label="忙碌" />
          </Avatar>
        </>
        // demo-code-end
      }
    </div>
  );
}
