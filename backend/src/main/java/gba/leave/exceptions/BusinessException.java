package gba.leave.exceptions;

public class BusinessException extends RuntimeException {
    private static final long serialVersionUID = 5590963835987720721L;
    private final String errorCode;

    public BusinessException(String message, String errorCode) {
        super(message);
        this.errorCode = errorCode;
    }

    public String getErrorCode() {
        return errorCode;
    }
}