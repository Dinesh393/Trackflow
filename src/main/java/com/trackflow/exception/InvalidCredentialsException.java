package com.trackflow.exception;

public class InvalidCredentialsException extends RuntimeException {

    private String msg;

    public InvalidCredentialsException(String msg) {
        this.msg = msg;
    }

    @Override
    public String getMessage() {
        return msg;
    }
}