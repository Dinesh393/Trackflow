// Shared API helpers. The refresh token lives in an HttpOnly cookie set by the backend;
// this file only ever handles the short-lived access token.

// Production calls go to this site's own /api (see functions/api/[[path]].js), which keeps
// the refresh cookie first-party. Set VITE_API_DIRECT=true to call the backend directly.
const useSameOrigin = import.meta.env.PROD && import.meta.env.VITE_API_DIRECT !== "true";

export const API_BASE_URL = (
    useSameOrigin ? "" : import.meta.env.VITE_API_BASE_URL || "http://localhost:8080"
).replace(/\/+$/, "");

// Non-secret marker: "this browser signed in". Also used to sync tabs.
export const SESSION_HINT_KEY = "trackflow-has-session";

let refreshInFlight = null;
let sessionGeneration = 0;

function setHint(active) {
    try {
        if (active) localStorage.setItem(SESSION_HINT_KEY, "1");
        else localStorage.removeItem(SESSION_HINT_KEY);
    } catch { /* storage can be unavailable */ }
}

export function hasSessionHint() {
    try {
        return localStorage.getItem(SESSION_HINT_KEY) === "1";
    } catch {
        return false;
    }
}

function storeSession(data) {
    sessionStorage.setItem("token", data.token);
    sessionStorage.setItem("user", JSON.stringify(data.user));
    setHint(true);
}

export function startSession(data) {
    sessionGeneration += 1;
    storeSession(data);
}

export function clearSession() {
    sessionGeneration += 1;
    sessionStorage.removeItem("token");
    sessionStorage.removeItem("user");
    setHint(false);
}

function apiError(message, status) {
    const error = new Error(message);
    error.status = status;
    return error;
}

async function doRefresh() {
    const generation = sessionGeneration;

    const response = await fetch(`${API_BASE_URL}/api/auth/refresh`, {
        method: "POST",
        credentials: "include"
    });
    const data = await response.json().catch(() => null);

    // A login or logout happened while waiting: this answer is stale.
    if (generation !== sessionGeneration) {
        const token = sessionStorage.getItem("token");
        if (!token) throw apiError("Signed out.", 401);
        return { token, user: JSON.parse(sessionStorage.getItem("user")) };
    }

    if (response.status === 401 || response.status === 403) {
        clearSession();
        window.dispatchEvent(new Event("trackflow:session-expired"));
        throw apiError("Session expired. Please log in again.", response.status);
    }

    // Server errors and unexpected bodies must not sign the user out.
    if (!response.ok || !data?.token || !data?.user) {
        throw apiError("Unable to reach TrackFlow. Please try again.", response.status);
    }

    storeSession(data);
    window.dispatchEvent(new CustomEvent("trackflow:session-refreshed", { detail: data.user }));
    return data;
}

// Only one refresh request runs at a time; concurrent callers share it.
export function refreshAccessToken() {
    if (!refreshInFlight) {
        refreshInFlight = doRefresh().finally(() => {
            refreshInFlight = null;
        });
    }
    return refreshInFlight;
}

export async function logoutSession() {
    const response = await fetch(`${API_BASE_URL}/api/auth/logout`, {
        method: "POST",
        credentials: "include"
    });
    if (!response.ok) throw apiError("Logout failed.", response.status);
    clearSession();
}

function buildHeaders(options, token) {
    return {
        ...(options.body && !(options.body instanceof FormData) ? { "Content-Type": "application/json" } : {}),
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...(options.headers || {})
    };
}

async function request(path, options = {}, expectBlob = false) {
    const send = (token) => fetch(`${API_BASE_URL}${path}`, {
        ...options,
        credentials: "include",
        headers: buildHeaders(options, token)
    });

    const sentToken = sessionStorage.getItem("token");
    let response = await send(sentToken);

    if (response.status === 401 && !path.startsWith("/api/auth/")) {
        // Another request may already have renewed the token.
        let token = sessionStorage.getItem("token");
        if (!token || token === sentToken) {
            token = (await refreshAccessToken()).token;
        }
        response = await send(token);
    }

    if (!response.ok) {
        const errorData = await response.json().catch(() => null);
        throw apiError(
            errorData?.error || errorData?.message || `Request failed (${response.status})`,
            response.status
        );
    }
    return expectBlob ? response.blob() : response.json().catch(() => null);
}

export async function apiRequest(path, options = {}) {
    return request(path, options, false);
}

export async function apiRequestBlob(path, options = {}) {
    return request(path, options, true);
}
