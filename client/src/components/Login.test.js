import React from "react";
import { render, screen, fireEvent } from "@testing-library/react";
import "@testing-library/jest-dom";
import Login from "./Login";

// ✅ Fix jsdom submit error
beforeAll(() => {
  HTMLFormElement.prototype.submit = jest.fn();
});

// mock logo
jest.mock("../assets/logo.png", () => "logo-mock.png");

// mock getUser action
jest.mock("../features/UserSlice", () => ({
  getUser: (payload) => ({ type: "users/getUser", payload }),
}));

// mock schema
jest.mock("../validations/userSchemaValidation", () => ({
  UserSchemaValidation: {},
}));

// mock yupResolver
jest.mock("@hookform/resolvers/yup", () => ({
  yupResolver: () => () => ({}),
}));

// ✅ react-hook-form mock (IMPORTANT: forward onChange + value)
const mockUseForm = {
  register: jest.fn((name, options) => ({
    name,
    value: options?.value,
    onChange: options?.onChange, // ✅ updates useState in component
  })),
  handleSubmit: jest.fn((fn) => (e) => {
    e?.preventDefault?.();
    return fn(); // validate() uses state (email/password)
  }),
  formState: { errors: {} },
};

jest.mock("react-hook-form", () => ({
  useForm: () => mockUseForm,
}));

// redux + router mocks
const mockDispatch = jest.fn();
const mockNavigate = jest.fn();

jest.mock("react-redux", () => ({
  useDispatch: () => mockDispatch,
  useSelector: (fn) =>
    fn({
      users: {
        user: null,
        isSuccess: false,
        isError: false,
        isLoading: false,
      },
    }),
}));

jest.mock("react-router-dom", () => {
  const actual = jest.requireActual("react-router-dom");
  return {
    ...actual,
    useNavigate: () => mockNavigate,
    Link: ({ to, children }) => <a href={to}>{children}</a>,
  };
});

describe("Login (Jest)", () => {
  beforeEach(() => {
    mockDispatch.mockClear();
    mockNavigate.mockClear();
    mockUseForm.formState.errors = {};
  });

  test("renders fields and texts", () => {
    render(<Login />);

    expect(
      screen.getByPlaceholderText(/please enter your email here/i)
    ).toBeInTheDocument();

    expect(
      screen.getByPlaceholderText(/please enter your password here/i)
    ).toBeInTheDocument();

    expect(screen.getByRole("button", { name: /sign in/i })).toBeInTheDocument();
    expect(screen.getByText(/forget password/i)).toBeInTheDocument();
    expect(screen.getByText(/no account\?/i)).toBeInTheDocument();
    expect(screen.getByText(/sign up now/i)).toBeInTheDocument();
  });

  test("typing in email/password works", () => {
    render(<Login />);

    const emailInput = screen.getByPlaceholderText(
      /please enter your email here/i
    );
    const passwordInput = screen.getByPlaceholderText(
      /please enter your password here/i
    );

    fireEvent.change(emailInput, { target: { value: "user@example.com" } });
    fireEvent.change(passwordInput, { target: { value: "123456" } });

    expect(emailInput.value).toBe("user@example.com");
    expect(passwordInput.value).toBe("123456");
  });

  test("shows validation errors if exist", () => {
    mockUseForm.formState.errors = {
      email: { message: "Email is required" },
      password: { message: "Password is required" },
    };

    render(<Login />);

    expect(screen.getByText(/email is required/i)).toBeInTheDocument();
    expect(screen.getByText(/password is required/i)).toBeInTheDocument();
  });

  test("clicking Sign In dispatches getUser with correct payload", () => {
    render(<Login />);

    const emailInput = screen.getByPlaceholderText(
      /please enter your email here/i
    );
    const passwordInput = screen.getByPlaceholderText(
      /please enter your password here/i
    );

    fireEvent.change(emailInput, { target: { value: "user@example.com" } });
    fireEvent.change(passwordInput, { target: { value: "123456" } });

    fireEvent.click(screen.getByRole("button", { name: /sign in/i }));

    expect(mockDispatch).toHaveBeenCalledTimes(1);
    expect(mockDispatch.mock.calls[0][0]).toEqual({
      type: "users/getUser",
      payload: { email: "user@example.com", password: "123456" },
    });
  });
});
