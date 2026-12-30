// Turn account request failures into messages the form can display.

export function accountError(error) {
  const status = error.response?.status;
  if (status === 401) return "The email or password is incorrect.";
  if (status === 409) return "Email is already registered";
  if (status === 400) {
    const body = error.response?.data;
    return Object.values(body?.data || {})[0] || body?.message || "Validation failed";
  }
  if (error.message === "Account created. Please sign in.") return error.message;
  if (!error.response) return "Unable to connect to the server.";
  return "An unexpected error occurred. Try again.";
}
