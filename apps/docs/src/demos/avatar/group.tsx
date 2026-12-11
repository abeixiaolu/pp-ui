import { Avatar, AvatarFallback, AvatarGroup, AvatarGroupCount, AvatarImage } from "@palmpay/ui";

export default function AvatarGroupDemo() {
  return (
    <div className="flex items-center gap-3">
      {
        // demo-code-start
        <AvatarGroup role="group" aria-label="项目成员">
          <Avatar>
            <AvatarImage src="/avatar/lin-xiaoyu.svg" alt="林晓雨" />
          </Avatar>
          <Avatar>
            <AvatarFallback>陈</AvatarFallback>
          </Avatar>
          <Avatar>
            <AvatarFallback>赵</AvatarFallback>
          </Avatar>
          <Avatar>
            <AvatarFallback>周</AvatarFallback>
          </Avatar>
          <AvatarGroupCount>+5</AvatarGroupCount>
        </AvatarGroup>
        // demo-code-end
      }
    </div>
  );
}
