package com.trackflow.dto;



public class AuthResponse {

    private String token;
    private String tokenType;
    private UserResponse user;

    public AuthResponse(String token, String tokenType, UserResponse user) {
        this.token = token;
        this.tokenType = tokenType;
        this.user = user;
    }

	public String getToken() {
		return token;
	}

	public String getTokenType() {
		return tokenType;
	}

	public UserResponse getUser() {
		return user;
	}
    
    
}