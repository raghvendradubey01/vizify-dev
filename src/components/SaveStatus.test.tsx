// @vitest-environment jsdom

import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import SaveStatus from "./SaveStatus";

describe("SaveStatus", () => {
  it("shows a retry action when saving fails", () => {
    const onRetry = vi.fn();

    render(<SaveStatus state="failed" retryable onRetry={onRetry} />);

    expect(screen.getByRole("status")).toHaveTextContent("Couldn't save");
    fireEvent.click(screen.getByRole("button", { name: "Retry" }));
    expect(onRetry).toHaveBeenCalledOnce();
  });
});
