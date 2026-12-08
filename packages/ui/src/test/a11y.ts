import axe, { type ElementContext, type Result, type RunOptions } from "axe-core";
import { expect } from "vite-plus/test";

function formatViolations(violations: Result[]): string {
  return violations
    .map((violation, index) => {
      const nodes = violation.nodes
        .map((node) => {
          const target = node.target.join(", ");
          const summary = node.failureSummary?.trim() ?? "";
          return `    - Target: ${target}\n      HTML: ${node.html}${
            summary ? `\n      ${summary.replaceAll("\n", "\n      ")}` : ""
          }`;
        })
        .join("\n");

      return [
        `${index + 1}. [${violation.impact ?? "unknown"}] ${violation.id}: ${violation.help}`,
        `   Docs: ${violation.helpUrl}`,
        nodes,
      ].join("\n");
    })
    .join("\n\n");
}

/**
 * Runs axe-core against a rendered container and asserts there are zero
 * accessibility violations. Formats detailed rule/node diagnostics on failure.
 */
export async function expectNoA11yViolations(
  container: ElementContext,
  options?: RunOptions
): Promise<void> {
  const results = await axe.run(container, {
    ...options,
    rules: {
      // jsdom does not implement canvas/layout paint required for color-contrast checks
      "color-contrast": { enabled: false },
      ...options?.rules,
    },
  });

  if (results.violations.length > 0) {
    expect.fail(
      `Expected no accessibility violations, found ${results.violations.length}:\n\n${formatViolations(results.violations)}`
    );
  }
}
