import { Avatar, AvatarFallback, AvatarImage } from "@palmpay/ui";

export default function AvatarImageErrorDemo() {
  return (
    <div className="flex items-center gap-3">
      {
        // demo-code-start
        <Avatar>
          <AvatarImage src="/avatar/not-found.png" alt="林晓雨" />
          <AvatarFallback>林</AvatarFallback>
        </Avatar>
        // demo-code-end
      }
    </div>
  );
}
