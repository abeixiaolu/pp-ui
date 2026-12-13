import { SearchIcon } from "@palmpay/icons";
import { Kbd, KbdGroup } from "@palmpay/ui";

export default function KbdWithIconDemo() {
  return (
    <div className="flex w-full items-center justify-center">
      {
        // demo-code-start
        <KbdGroup>
          <Kbd>
            <SearchIcon /> K
          </Kbd>
        </KbdGroup>
        // demo-code-end
      }
    </div>
  );
}
