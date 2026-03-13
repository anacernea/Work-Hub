package gba.leave.exceptions;

import gba.leave.constants.AppErrors;

public class BaseException extends RuntimeException{

	private static final long serialVersionUID = 5590963835987720721L;

	public BaseException(Integer errorCode, String errorMessage) {
		super(errorMessage);
	}
	
	public BaseException(AppErrors error) {
		super(error.getMessage());
	}	
	
}
