
import React from "react";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { describe, test, expect, vi, beforeEach } from "vitest";
import { MemoryRouter, useNavigate } from "react-router-dom";
import Login from "./Login";
import api from "../services/api";

// Mock API
vi.mock("../services/api", () => ({
  default: {
    post: vi.fn()
  }
}));

// Mock navigation
const mockNavigate = vi.fn();

vi.mock("react-router-dom", async () => {
  const actual = await vi.importActual("react-router-dom");

  return {
    ...actual,
    useNavigate: () => mockNavigate
  };
});

describe("Login Component", () => {

  beforeEach(() => {
    vi.clearAllMocks();
    localStorage.clear();
  });

  const renderLogin = () => {
    return render(
      <MemoryRouter>
        <Login />
      </MemoryRouter>
    );
  };

  test("renders login form correctly", () => {
    renderLogin();

    expect(screen.getByText("My Bank")).toBeInTheDocument();
    expect(screen.getByText("Customer Login")).toBeInTheDocument();

    expect(screen.getByPlaceholderText("Enter Customer ID"))
      .toBeInTheDocument();

    expect(screen.getByPlaceholderText("Enter Password"))
      .toBeInTheDocument();

    expect(screen.getByRole("button", { name: "Login" }))
      .toBeInTheDocument();
  });

  test("allows entering customer ID and password", () => {
    renderLogin();

    const customerId = screen.getByPlaceholderText("Enter Customer ID");
    const password = screen.getByPlaceholderText("Enter Password");

    fireEvent.change(customerId, {
      target: { value: "CUST101" }
    });

    fireEvent.change(password, {
      target: { value: "password123" }
    });

    expect(customerId).toHaveValue("CUST101");
    expect(password).toHaveValue("password123");
  });

  test("logs in successfully and navigates to dashboard", async () => {
    const customer = {
      customerId: "CUST101",
      name: "Test Customer"
    };

    api.post.mockResolvedValue({
      data: {
        token: "mock-token",
        customer
      }
    });

    renderLogin();

    fireEvent.change(screen.getByPlaceholderText("Enter Customer ID"), {
      target: { value: "CUST101" }
    });

    fireEvent.change(screen.getByPlaceholderText("Enter Password"), {
      target: { value: "password123" }
    });

    fireEvent.click(screen.getByRole("button", { name: "Login" }));

    await waitFor(() => {
      expect(api.post).toHaveBeenCalledWith("/auth/login", {
        customerId: "CUST101",
        password: "password123"
      });
    });

    await waitFor(() => {
      expect(localStorage.getItem("token")).toBe("mock-token");

      expect(JSON.parse(localStorage.getItem("customer")))
        .toEqual(customer);

      expect(mockNavigate).toHaveBeenCalledWith("/dashboard");
    });
  });

  test("displays error message when login fails", async () => {
    api.post.mockRejectedValue({
      response: {
        data: {
          message: "Invalid credentials"
        }
      }
    });

    renderLogin();

    fireEvent.change(screen.getByPlaceholderText("Enter Customer ID"), {
      target: { value: "CUST101" }
    });

    fireEvent.change(screen.getByPlaceholderText("Enter Password"), {
      target: { value: "wrongpassword" }
    });

    fireEvent.click(screen.getByRole("button", { name: "Login" }));

    expect(await screen.findByText("Invalid credentials"))
      .toBeInTheDocument();

    expect(mockNavigate).not.toHaveBeenCalled();
  });

  test("displays default error when API error has no message", async () => {
    api.post.mockRejectedValue(new Error("Network error"));

    renderLogin();

    fireEvent.change(screen.getByPlaceholderText("Enter Customer ID"), {
      target: { value: "CUST101" }
    });

    fireEvent.change(screen.getByPlaceholderText("Enter Password"), {
      target: { value: "password123" }
    });

    fireEvent.click(screen.getByRole("button", { name: "Login" }));

    expect(await screen.findByText("Login failed"))
      .toBeInTheDocument();
  });

  test("shows loading state while login is processing", async () => {
    let resolveLogin;

    api.post.mockReturnValue(
      new Promise((resolve) => {
        resolveLogin = resolve;
      })
    );

    renderLogin();

    fireEvent.change(screen.getByPlaceholderText("Enter Customer ID"), {
      target: { value: "CUST101" }
    });

    fireEvent.change(screen.getByPlaceholderText("Enter Password"), {
      target: { value: "password123" }
    });

    fireEvent.click(screen.getByRole("button", { name: "Login" }));

    expect(screen.getByRole("button", { name: "Logging in..." }))
      .toBeDisabled();

    resolveLogin({
      data: {
        token: "mock-token",
        customer: { customerId: "CUST101" }
      }
    });

    await waitFor(() => {
      expect(mockNavigate).toHaveBeenCalledWith("/dashboard");
    });
  });

  test("customer ID and password fields are required", () => {
    renderLogin();

    expect(screen.getByPlaceholderText("Enter Customer ID"))
      .toBeRequired();

    expect(screen.getByPlaceholderText("Enter Password"))
      .toBeRequired();
  });

});
