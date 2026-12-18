package com.trackflow.exception;

public class AccountDisabledException extends RuntimeException {

    private String msg;

    public AccountDisabledException(String msg) {
        this.msg = msg;
    }

    @Override
    public String getMessage() {
        return msg;
    }
}