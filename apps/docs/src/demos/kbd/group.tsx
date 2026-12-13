import { Kbd, KbdGroup } from "@palmpay/ui";

export default function KbdGroupDemo() {
  return (
    <div className="flex w-full flex-wrap items-center justify-center gap-4">
      {
        // demo-code-start
        <>
          <KbdGroup>
            <Kbd>⌘</Kbd>
            <Kbd>K</Kbd>
          </KbdGroup>
          <KbdGroup>
            <Kbd>Ctrl</Kbd>
            <Kbd>Shift</Kbd>
            <Kbd>P</Kbd>
          </KbdGroup>
        </>
        // demo-code-end
      }
    </div>
  );
}
