/*
 * Purpose:
 * Represents an exception thrown when a user registers
 * with an email address that already exists.
 */

package com.trackflow.exception;

public class EmailAlreadyExistsException extends RuntimeException {

    private String msg;

    public EmailAlreadyExistsException(String msg) {
        this.msg = msg;
    }

    @Override
    public String getMessage() {
        return msg;
    }
}