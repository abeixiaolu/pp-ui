import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vite-plus/test";
import { expectNoA11yViolations } from "../../test/a11y";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "./card";

describe("Card", () => {
  it("renders header, content, and footer slots with data attributes", () => {
    const { container } = render(
      <Card variant="elevated">
        <CardHeader>
          <CardTitle>Settlement Summary</CardTitle>
          <CardDescription>Daily payout overview</CardDescription>
        </CardHeader>
        <CardContent>NGN 1,250,000.00</CardContent>
        <CardFooter>Updated just now</CardFooter>
      </Card>
    );

    const card = container.firstElementChild;
    expect(card?.getAttribute("data-slot")).toBe("card");
    expect(card?.getAttribute("data-variant")).toBe("elevated");
    expect(screen.getByText("Settlement Summary").getAttribute("data-slot")).toBe("card-title");
    expect(screen.getByText("Daily payout overview").getAttribute("data-slot")).toBe(
      "card-description"
    );
    expect(screen.getByText("NGN 1,250,000.00").getAttribute("data-slot")).toBe("card-content");
    expect(screen.getByText("Updated just now").getAttribute("data-slot")).toBe("card-footer");
  });

  it("has no accessibility violations", async () => {
    const { container } = render(
      <Card>
        <CardHeader>
          <CardTitle>Account</CardTitle>
        </CardHeader>
        <CardContent>Active</CardContent>
      </Card>
    );
    await expectNoA11yViolations(container);
  });
});
