import { cleanup, render, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vite-plus/test";

import {
  Avatar,
  AvatarBadge,
  AvatarFallback,
  AvatarGroup,
  AvatarGroupCount,
  AvatarImage,
} from "./avatar";

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

describe("Avatar behavior", () => {
  it("shows the fallback after the image fails to load", async () => {
    const statuses: string[] = [];

    class FailingImage {
      onload: (() => void) | null = null;
      onerror: (() => void) | null = null;
      complete = false;
      naturalWidth = 0;

      set src(_value: string) {
        this.onerror?.();
      }
    }

    vi.stubGlobal("Image", FailingImage);

    const { container } = render(
      <Avatar>
        <AvatarImage
          src="/avatar/missing.png"
          alt="林晓雨"
          onLoadingStatusChange={(status) => statuses.push(status)}
        />
        <AvatarFallback>林</AvatarFallback>
      </Avatar>
    );

    await waitFor(() => expect(statuses).toContain("error"));
    expect(screen.getByText("林")).toBeTruthy();
    expect(container.querySelector('[data-slot="avatar-image"]')).toBeNull();
  });

  it("writes the size preset to data-size and keeps the default", () => {
    const { rerender } = render(<Avatar data-testid="avatar" />);

    expect(screen.getByTestId("avatar").getAttribute("data-size")).toBe("default");

    rerender(<Avatar data-testid="avatar" size="sm" />);
    expect(screen.getByTestId("avatar").getAttribute("data-size")).toBe("sm");

    rerender(<Avatar data-testid="avatar" size="lg" />);
    expect(screen.getByTestId("avatar").getAttribute("data-size")).toBe("lg");
  });

  it("renders the badge inside the avatar without a clipping ancestor", () => {
    const { container } = render(
      <Avatar>
        <AvatarFallback>林</AvatarFallback>
        <AvatarBadge data-testid="badge" aria-label="在线" />
      </Avatar>
    );

    const root = container.querySelector('[data-slot="avatar"]');
    const fallback = container.querySelector('[data-slot="avatar-fallback"]');
    const badge = screen.getByTestId("badge");

    expect(root).not.toBeNull();
    expect(root?.contains(badge)).toBe(true);
    expect(badge.parentElement).toBe(root);
    expect(root?.className).not.toContain("overflow-hidden");
    expect(fallback?.className).toContain("overflow-hidden");
    expect(fallback?.className).toContain("rounded-full");
  });

  it("keeps the separator ring rules on the avatar group", () => {
    const { container } = render(
      <AvatarGroup data-testid="group" role="group" aria-label="项目成员">
        <Avatar>
          <AvatarFallback>林</AvatarFallback>
        </Avatar>
        <Avatar>
          <AvatarFallback>陈</AvatarFallback>
        </Avatar>
        <AvatarGroupCount>+5</AvatarGroupCount>
      </AvatarGroup>
    );

    const group = screen.getByTestId("group");
    expect(group.className).toContain("-space-x-2");
    expect(group.className).toContain("*:data-[slot=avatar]:ring-2");
    expect(group.className).toContain("*:data-[slot=avatar]:ring-background");
    expect(container.querySelectorAll('[data-slot="avatar"]')).toHaveLength(2);
    expect(screen.getByText("+5")).toBeTruthy();
  });

  it("keeps every avatar layer circular", () => {
    const { container } = render(
      <AvatarGroup>
        <Avatar>
          <AvatarFallback>林</AvatarFallback>
          <AvatarBadge />
        </Avatar>
        <AvatarGroupCount>+5</AvatarGroupCount>
      </AvatarGroup>
    );

    for (const slot of ["avatar", "avatar-fallback", "avatar-badge", "avatar-group-count"]) {
      const element = container.querySelector(`[data-slot="${slot}"]`);
      expect(element).not.toBeNull();
      expect(element?.className).toContain("rounded-full");
    }
  });
});
