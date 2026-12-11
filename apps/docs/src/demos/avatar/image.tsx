import { Avatar, AvatarImage } from "@palmpay/ui";

export default function AvatarImageDemo() {
  return (
    <div className="flex items-center gap-3">
      {
        // demo-code-start
        <Avatar>
          <AvatarImage src="/avatar/lin-xiaoyu.svg" alt="林晓雨" />
        </Avatar>
        // demo-code-end
      }
    </div>
  );
}
