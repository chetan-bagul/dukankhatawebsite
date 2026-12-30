// All JSON endpoints in RC2 use the same ApiResponse envelope.
export function validateApiResponse(body) {
  if (!body || typeof body !== "object" || Array.isArray(body) ||
      typeof body.success !== "boolean" || !Object.hasOwn(body, "data"))
    throw new Error("Invalid response from the server.");
  if (!body.success)
    throw new Error(typeof body.message === "string" ? body.message : "Request failed");
  return body.data;
}

export function validUser(value) {
  if (!value || !Number.isSafeInteger(value.id) || value.id < 1 ||
      typeof value.name !== "string" || typeof value.email !== "string")
    throw new Error("Invalid response from the server.");
  return value;
}
