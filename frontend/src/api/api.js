// Shared API helpers. Refresh credentials are held in an HttpOnly cookie by the backend.
const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL || "http://localhost:8080").replace(/\/+$/, "");

let refreshInFlight = null;

async function refreshAccessToken() {
    if (!refreshInFlight) {
        refreshInFlight = fetch(`${API_BASE_URL}/api/auth/refresh`, {
            method: "POST",
            credentials: "include",
            headers: { "Content-Type": "application/json" }
        }).then(async (response) => {
            const data = await response.json().catch(() => null);
            if (!response.ok || !data?.token || !data?.user) {
                throw new Error(data?.message || "Your session has expired.");
            }
            sessionStorage.setItem("token", data.token);
            sessionStorage.setItem("user", JSON.stringify(data.user));
            return data;
        }).finally(() => {
            refreshInFlight = null;
        });
    }
    return refreshInFlight;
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

    let response = await send(sessionStorage.getItem("token"));
    if (response.status === 401 && path !== "/api/auth/refresh" && path !== "/api/auth/login") {
        try {
            const refreshed = await refreshAccessToken();
            window.dispatchEvent(new CustomEvent("trackflow:session-refreshed", { detail: refreshed.user }));
            response = await send(refreshed.token);
        } catch (error) {
            sessionStorage.removeItem("token");
            sessionStorage.removeItem("user");
            window.dispatchEvent(new Event("trackflow:session-expired"));
            throw error;
        }
    }

    if (!response.ok) {
        const errorData = await response.json().catch(() => null);
        throw new Error(errorData?.error || errorData?.message || `Request failed (${response.status})`);
    }
    return expectBlob ? response.blob() : response.json().catch(() => null);
}

export async function apiRequest(path, options = {}) {
    return request(path, options, false);
}

export async function apiRequestBlob(path, options = {}) {
    return request(path, options, true);
}

export { refreshAccessToken };
