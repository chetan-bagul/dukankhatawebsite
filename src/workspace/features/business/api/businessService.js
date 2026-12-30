// Keep shop management endpoints separate from the business selection controls.

import axios from "../../../lib/axiosInstance";
const optional = (value) => value?.trim() || null;
function payload(b) {
  return {
    name: b.name.trim(),
    businessType: b.businessType.trim(),
    phone: optional(b.phone),
    email: optional(b.email)?.toLowerCase() ?? null,
    address: optional(b.address),
    gstNumber: optional(b.gstNumber)?.toUpperCase() ?? null,
  };
}
export async function getAllBusinesses(signal) {
  return (await axios.get("/businesses", { signal })).data.data;
}
export async function getBusinessById(id, signal) {
  return (await axios.get(`/businesses/${id}`, { signal })).data.data;
}
export async function createBusiness(b) {
  return (await axios.post("/businesses", payload(b))).data.data;
}
export async function updateBusiness(id, b) {
  return (await axios.put(`/businesses/${id}`, payload(b))).data.data;
}
