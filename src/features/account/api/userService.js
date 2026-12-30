// Send account requests through the shared client so profile changes use the same session.

import axiosInstance from "../../../lib/axiosInstance";
import { validUser } from "../../../lib/apiResponse";

export async function getCurrentUser() {
  const response = await axiosInstance.get("/users/me");

  return validUser(response.data.data);
}

export async function updateCurrentUser({ name }) {
  const response = await axiosInstance.put("/users/me", {
    name: name.trim(),
  });

  return validUser(response.data.data);
}

// The server invalidates the session on success. Confirmation stays in the form.
export async function updatePassword({ currentPassword, newPassword }) {
  const response = await axiosInstance.put("/users/me/password", { currentPassword, newPassword });
  if (response.data?.success !== true) throw new Error("Password update was not confirmed.");
}
