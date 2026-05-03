package gba.leave.dto;

import gba.leave.constants.LeaveRequestStatus;

public class ReviewLeaveRequestDto {

    private LeaveRequestStatus status;
    private String comment;

    public LeaveRequestStatus getStatus() {
        return status;
    }

    public void setStatus(LeaveRequestStatus status) {
        this.status = status;
    }

    public String getComment() {
        return comment;
    }

    public void setComment(String comment) {
        this.comment = comment;
    }
}
