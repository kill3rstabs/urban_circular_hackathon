// Use nullish coalescing (??) so empty string '' is respected (for Docker/production)
// while undefined falls back to localhost (for local development)
const API_BASE = process.env.NEXT_PUBLIC_API_BASE ?? "http://localhost:5000"

async function apiFetch(path, options = {}) {
  const headers = {
    "Content-Type": "application/json",
    ...(options.headers || {}),
  }

  const config = {
    headers,
    method: options.method || "GET",
  }

  if (options.body) {
    config.body = typeof options.body === "string" ? options.body : JSON.stringify(options.body)
  }

  const response = await fetch(`${API_BASE}${path}`, config)
  const data = await response.json().catch(() => ({}))
  if (!response.ok) {
    const message = data?.message || "Request failed"
    throw new Error(message)
  }
  return data
}

export function signupUser(payload) {
  return apiFetch("/api/auth/signup", { method: "POST", body: payload })
}

export function loginUser(payload) {
  return apiFetch("/api/auth/login", { method: "POST", body: payload })
}

export function fetchDashboard(userId) {
  return apiFetch("/api/dashboard", { headers: { "X-User-Id": String(userId) } })
}

export function fetchChallenges(userId) {
  return apiFetch("/api/challenges", { headers: { "X-User-Id": String(userId) } })
}

export function completeChallenge(userId, challengeId) {
  return apiFetch(`/api/challenges/${challengeId}/complete`, {
    method: "POST",
    headers: { "X-User-Id": String(userId) },
    body: { status: "completed" },
  })
}

export function regenerateChallenges(userId) {
  return apiFetch("/api/challenges/regenerate", {
    method: "POST",
    headers: { "X-User-Id": String(userId) },
  })
}

export function fetchProducts(userId) {
  return apiFetch("/api/products", { headers: { "X-User-Id": String(userId) } })
}

export function purchaseProduct(userId, productId) {
  return apiFetch(`/api/products/${productId}/purchase`, {
    method: "POST",
    headers: { "X-User-Id": String(userId) },
  })
}

export function fetchCompanies(userId) {
  return apiFetch("/api/companies", { headers: { "X-User-Id": String(userId) } })
}

export function refreshCompanies(userId) {
  return apiFetch("/api/companies/refresh", {
    method: "POST",
    headers: { "X-User-Id": String(userId) },
  })
}

export function fetchSocialFeed(userId) {
  return apiFetch("/api/social/posts", { headers: { "X-User-Id": String(userId) } })
}

export function createSocialPost(userId, payload) {
  return apiFetch("/api/social/posts", {
    method: "POST",
    headers: { "X-User-Id": String(userId) },
    body: payload,
  })
}

export async function uploadImage(userId, file) {
  const formData = new FormData()
  formData.append("file", file)

  const response = await fetch(`${API_BASE}/api/social/upload`, {
    method: "POST",
    headers: { "X-User-Id": String(userId) },
    body: formData,
  })

  const data = await response.json().catch(() => ({}))
  if (!response.ok) {
    const message = data?.message || "Upload failed"
    throw new Error(message)
  }
  return data
}

export function likeSocialPost(userId, postId) {
  return apiFetch(`/api/social/posts/${postId}/like`, {
    method: "POST",
    headers: { "X-User-Id": String(userId) },
  })
}

