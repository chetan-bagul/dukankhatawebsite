// Keep authentication requests together so forms can focus on validation and feedback.

import axiosInstance from "../../../lib/axiosInstance";
import { validUser } from "../../../lib/apiResponse";

// Register new user
export async function signUp({ name, email, password }) {
  const response = await axiosInstance.post("/auth/register", {
    name: name.trim(),
    email: email.trim(),
    password,
  });

  return response.data.data;
}

// Login user
export async function signIn({ email, password }) {
  const response = await axiosInstance.post("/auth/login", {
    email: email.trim(),
    password,
  });

  const result = response.data.data;
  validUser(result?.user);
  return result;
}

// Logout user
export async function signOut() {
  const response = await axiosInstance.post("/auth/logout");

  return response.data;
}
