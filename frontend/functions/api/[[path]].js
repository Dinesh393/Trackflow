// Cloudflare Pages Function: forwards /api/* to the Spring Boot backend.
// The browser then sees the refresh cookie as first-party, so it is not blocked
// or discarded the way a cross-site cookie is.
// Requires BACKEND_URL (or the existing VITE_API_BASE_URL) in the Pages project variables.

export async function onRequest({ request, env }) {
    const backend = (env.BACKEND_URL || env.VITE_API_BASE_URL || "").replace(/\/+$/, "");
    const url = new URL(request.url);

    if (!backend || new URL(backend).origin === url.origin) {
        return Response.json({ error: "BACKEND_URL is not configured." }, { status: 500 });
    }

    // Only this site's own pages may use the proxy.
    const origin = request.headers.get("Origin");
    if (origin && origin !== url.origin) {
        return Response.json({ error: "Cross-origin request rejected." }, { status: 403 });
    }

    const headers = new Headers(request.headers);
    headers.delete("Origin");
    headers.delete("Host");

    const hasBody = request.method !== "GET" && request.method !== "HEAD";

    try {
        return await fetch(`${backend}${url.pathname}${url.search}`, {
            method: request.method,
            headers,
            body: hasBody ? request.body : undefined,
            duplex: hasBody ? "half" : undefined,
            redirect: "manual"
        });
    } catch {
        return Response.json({ error: "Backend is unreachable." }, { status: 502 });
    }
}
