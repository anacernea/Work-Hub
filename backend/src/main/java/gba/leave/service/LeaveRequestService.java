package gba.leave.service;

import gba.leave.constants.LeaveRequestStatus;
import gba.leave.entity.LeaveRequest;
import gba.leave.provider.LeaveRequestProvider;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Component;

import java.util.List;

@Component
public class LeaveRequestService {

    @Autowired
    LeaveRequestProvider leaveRequestProvider;

    public LeaveRequest getLeaveRequestById(Integer leaveRequestId)
    {
        return leaveRequestProvider.getLeaveRequestById(leaveRequestId);
    }

    public List<LeaveRequest> getLeaveRequestsByUserId(Integer userId)
    {
        return leaveRequestProvider.getLeaveRequestsByUserId(userId);
    }
    public LeaveRequest addLeaveRequest(LeaveRequest leaveRequest)
    {
        return leaveRequestProvider.addLeaveRequest(leaveRequest);
    }
    public void deleteLeaveRequest(Integer leaveRequestId)
    {
        leaveRequestProvider.deleteLeaveRequest(leaveRequestId);
    }
    public LeaveRequest updateStatus(Integer leaveRequestId, LeaveRequestStatus status)
    {
        return leaveRequestProvider.updateStatus(leaveRequestId, status);
    }
}
