// api.js - everything that talks to the REST API lives here.
const BASE_URL = "https://fakestoreapi.com";
const TIMEOUT_MS = 10000;

export class ApiError extends Error {
  constructor(message, status = null) {
    super(message);
    this.name = "ApiError";
    this.status = status;
  }
}

async function request(path) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);

  let response;
  try {
    response = await fetch(`${BASE_URL}${path}`, { signal: controller.signal });
  } catch (error) {
    if (error.name === "AbortError") {
      throw new ApiError("The request took too long. Please try again.");
    }
    throw new ApiError("Network error. Check your connection and try again.");
  } finally {
    clearTimeout(timer);
  }

  if (!response.ok) {
    throw new ApiError(`The server returned an error (${response.status}). Please try again.`, response.status);
  }

  try {
    return await response.json();
  } catch {
    throw new ApiError("The server sent data we could not read.");
  }
}

export async function fetchProducts() {
  const data = await request("/products");
  if (!Array.isArray(data)) {
    throw new ApiError("The server sent an unexpected response.");
  }
  return data;
}
