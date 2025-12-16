import React from "react";
import { render, screen, fireEvent } from "@testing-library/react";
import "@testing-library/jest-dom";
import Register from "./Register";

// ✅ fix jsdom submit
beforeAll(() => {
  HTMLFormElement.prototype.submit = jest.fn();
});

// mock logo
jest.mock("../assets/logo.png", () => "logo-mock.png");

// mock addUser
jest.mock("../features/UserSlice", () => ({
  addUser: (payload) => ({ type: "users/addUser", payload }),
}));

// mock validation
jest.mock("../validations/UserRegisterSchemaValidation", () => ({
  UserRegisterSchemaValidation: {},
}));

// mock yup
jest.mock("@hookform/resolvers/yup", () => ({
  yupResolver: () => () => ({}),
}));

// mock react-hook-form
const mockUseForm = {
  register: jest.fn(() => ({})),
  handleSubmit: jest.fn((fn) => (e) => {
    e?.preventDefault?.();
    fn({});
  }),
  formState: { errors: {} },
};

jest.mock("react-hook-form", () => ({
  useForm: () => mockUseForm,
}));

// redux + router
const mockDispatch = jest.fn();
const mockNavigate = jest.fn();

jest.mock("react-redux", () => ({
  useDispatch: () => mockDispatch,
  useSelector: (fn) =>
    fn({
      users: {
        message: "",
        isError: false,
        isSuccess: false,
        isLoading: false,
      },
    }),
}));

jest.mock("react-router-dom", () => {
  const actual = jest.requireActual("react-router-dom");
  return {
    ...actual,
    useNavigate: () => mockNavigate,
  };
});

describe("Register Component (Jest)", () => {
  beforeEach(() => {
    mockDispatch.mockClear();
    mockNavigate.mockClear();
    mockUseForm.formState.errors = {};
  });

  test("renders inputs and button", () => {
    render(<Register />);
    expect(screen.getByRole("button", { name: /sign in/i })).toBeInTheDocument();
  });

  test("shows validation errors", () => {
    mockUseForm.formState.errors = {
      uname: { message: "Username is required" },
      pic: { message: "Profile picture is required" },
      email: { message: "Email is required" },
      password: { message: "Password is required" },
    };

    render(<Register />);

    expect(screen.getByText(/username is required/i)).toBeInTheDocument();
    expect(screen.getByText(/profile picture is required/i)).toBeInTheDocument();
    expect(screen.getByText(/email is required/i)).toBeInTheDocument();
    expect(screen.getByText(/password is required/i)).toBeInTheDocument();
  });

  test("clicking Sign In dispatches addUser and navigates", () => {
    render(<Register />);

    fireEvent.click(screen.getByRole("button", { name: /sign in/i }));

    expect(mockDispatch).toHaveBeenCalledTimes(1);
    expect(mockDispatch.mock.calls[0][0].type).toBe("users/addUser");
    expect(mockNavigate).toHaveBeenCalledWith("/");
  });

  test("matches snapshot", () => {
    const { container } = render(<Register />);
    expect(container).toMatchSnapshot();
  });
});
