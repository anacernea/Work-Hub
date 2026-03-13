package gba.leave.exceptions;


import gba.leave.constants.AppErrors;
import org.slf4j.event.Level;

public class GBALeaveException extends BaseException{
	
	private Level level = Level.ERROR;

	private static final long serialVersionUID = -3359856684540323308L;

	public GBALeaveException(Integer errorCode, String errorMessage) {
		super(errorCode, errorMessage);
	}
	
	public GBALeaveException(Integer errorCode, String errorMessage, Level level) {
		super(errorCode, errorMessage);
		this.level = level;
	}
	
	public GBALeaveException(AppErrors error) {
		super(error);
	}

	public Level getLevel() {
		return level;
	}

	public void setLevel(Level level) {
		this.level = level;
	}

}
