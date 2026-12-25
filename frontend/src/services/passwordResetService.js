
import { apiRequest } from "../api/api";

export const forgotPassword = async (email) => {
    return apiRequest("/api/auth/forgot-password", {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify({ email })
    });
};

export const resetPassword = async (token, newPassword) => {
    return apiRequest("/api/auth/reset-password", {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify({
            token,
            newPassword
        })
    });
};
