
// Purpose: Shared Fetch API helpers for communicating with TrackFlow backend.

const API_BASE_URL =
    import.meta.env.VITE_API_BASE_URL || "http://localhost:8080";

// Existing JSON API helper
export async function apiRequest(path, options = {}) {

    const token = sessionStorage.getItem("token");

    const response = await fetch(`${API_BASE_URL}${path}`, {
        ...options,
        headers: {
            "Content-Type": "application/json",
            ...(token && {
                Authorization: `Bearer ${token}`
            }),
            ...(options.headers || {}),
        },
    });

    const data = await response.json().catch(() => null);

    if (!response.ok) {
        throw new Error(
            data?.error ||
            data?.message ||
            `Request failed (${response.status})`
        );
    }

    return data;
}

// PDF and other binary response helper
export async function apiRequestBlob(path, options = {}) {

    const token = sessionStorage.getItem("token");

    const response = await fetch(`${API_BASE_URL}${path}`, {
        ...options,
        headers: {
            ...(token && {
                Authorization: `Bearer ${token}`
            }),
            ...(options.headers || {}),
        },
    });

    if (!response.ok) {

        const errorData = await response.json().catch(() => null);

        throw new Error(
            errorData?.error ||
            errorData?.message ||
            `Request failed (${response.status})`
        );
    }

    return response.blob();
}
