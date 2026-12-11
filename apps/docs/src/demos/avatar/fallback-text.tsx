import { Avatar, AvatarFallback } from "@palmpay/ui";

export default function AvatarFallbackTextDemo() {
  return (
    <div className="flex items-center gap-3">
      {
        // demo-code-start
        <>
          <Avatar>
            <AvatarFallback>林</AvatarFallback>
          </Avatar>
          <Avatar>
            <AvatarFallback>陈</AvatarFallback>
          </Avatar>
          <Avatar>
            <AvatarFallback>赵</AvatarFallback>
          </Avatar>
        </>
        // demo-code-end
      }
    </div>
  );
}
