import { render, screen } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { MemoryRouter } from "react-router";
import { describe, expect, it, vi } from "vitest";
import { DashboardPage } from "./DashboardPage";

vi.mock("../features/documents/document-service", () => ({
  listDocuments: () => Promise.resolve([]),
  createDocument: () => Promise.resolve({ id: "1" })
}));

describe("DashboardPage", () => {
  it("renders document controls", () => {
    render(
      <QueryClientProvider client={new QueryClient()}>
        <MemoryRouter>
          <DashboardPage view="all" />
        </MemoryRouter>
      </QueryClientProvider>
    );
    expect(screen.getByRole("button", { name: /create/i })).toBeInTheDocument();
    expect(screen.getByLabelText(/search documents/i)).toBeInTheDocument();
  });
});
