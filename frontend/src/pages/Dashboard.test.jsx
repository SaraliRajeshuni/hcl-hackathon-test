import React from 'react';
import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import Dashboard from "./Dashboard";
import api from "../services/api";

// Mock API
vi.mock("../services/api", () => ({
  default: {
    get: vi.fn(),
  },
}));

describe("Dashboard Component", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  const renderDashboard = () => {
    return render(
      <MemoryRouter>
        <Dashboard />
      </MemoryRouter>
    );
  };

  it("should display loading message initially", () => {
    api.get.mockReturnValue(new Promise(() => {}));

    renderDashboard();

    expect(
      screen.getByText("Loading dashboard...")
    ).toBeInTheDocument();
  });

  it("should display customer name", async () => {
    localStorage.setItem(
      "customer",
      JSON.stringify({ name: "Harshini" })
    );

    api.get.mockResolvedValue({
      data: { accounts: [] },
    });

    renderDashboard();

    expect(
      await screen.findByText("Welcome, Harshini!")
    ).toBeInTheDocument();
  });

  it("should fetch account summary from API", async () => {
    api.get.mockResolvedValue({
      data: { accounts: [] },
    });

    renderDashboard();

    await waitFor(() => {
      expect(api.get).toHaveBeenCalledWith("/accounts/summary");
    });
  });

  it("should display account details", async () => {
    api.get.mockResolvedValue({
      data: {
        accounts: [
          {
            accountHolder: "Harshini",
            accountType: "Savings",
            accountNumber: "123456789",
            availableBalance: 25000,
          },
        ],
      },
    });

    renderDashboard();

    expect(
      await screen.findByText("Harshini")
    ).toBeInTheDocument();

    expect(screen.getByText("Savings")).toBeInTheDocument();
    expect(screen.getByText("123456789")).toBeInTheDocument();
    expect(screen.getByText("25000")).toBeInTheDocument();
  });

  it("should display error when API request fails", async () => {
    api.get.mockRejectedValue(new Error("API Error"));

    renderDashboard();

    expect(
      await screen.findByText("Unable to load accounts")
    ).toBeInTheDocument();
  });

  it("should display account details link", async () => {
    api.get.mockResolvedValue({
      data: {
        accounts: [
          {
            accountHolder: "Harshini",
            accountType: "Savings",
            accountNumber: "123456789",
            availableBalance: 25000,
          },
        ],
      },
    });

    renderDashboard();

    const link = await screen.findByRole("link", {
      name: "View Details",
    });

    expect(link).toHaveAttribute(
      "href",
      "/account/123456789"
    );
  });

  it("should display banking service links", async () => {
    api.get.mockResolvedValue({
      data: { accounts: [] },
    });

    renderDashboard();

    expect(
      await screen.findByRole("link", {
        name: "Manage Beneficiaries",
      })
    ).toHaveAttribute("href", "/beneficiaries");

    expect(
      screen.getByRole("link", {
        name: "Fund Transfer",
      })
    ).toHaveAttribute("href", "/transfer");

    expect(
      screen.getByRole("link", {
        name: "Transaction History",
      })
    ).toHaveAttribute("href", "/transactions");
  });
});
