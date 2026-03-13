package gba.leave.constants;

public enum AppErrors {
    INTERNAL_SERVER_ERROR(0, "Internal service error!"),    
    INVALID_INPUT(1,"Invalid input!");
	

    private Integer code;
    private String message;

    AppErrors(Integer code, String message) {
        this.code = code;
        this.message = message;
    }

    public Integer getCode() {
        return code;
    }

    public void setCode(Integer code) {
        this.code = code;
    }

    public String getMessage() {
        return message;
    }

    public void setMessage(String message) {
        this.message = message;
    }
}