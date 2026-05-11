package gba.leave.service;

import gba.leave.constants.LeaveRequestStatus;
import gba.leave.entity.LeaveRequest;
import gba.leave.provider.LeaveRequestProvider;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Component;

import java.time.LocalDate;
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

    public List<LeaveRequest> getLeaveRequestsByApproverId(Integer approverId)
    {
        return leaveRequestProvider.getLeaveRequestsByApproverId(approverId);
    }

    public List<LeaveRequest> getLeaveRequestsByCompanyId(Integer companyId)
    {
        return leaveRequestProvider.getLeaveRequestsByCompanyId(companyId);
    }

    public LeaveRequest addLeaveRequest(LeaveRequest leaveRequest)
    {
        return leaveRequestProvider.addLeaveRequest(leaveRequest);
    }

    public LeaveRequest updateLeaveRequest(Integer leaveRequestId, LeaveRequestStatus status, String comment)
    {
        return leaveRequestProvider.updateLeaveRequest(leaveRequestId, status, comment);
    }

    public void cancelLeaveRequest(Integer leaveRequestId)
    {
        leaveRequestProvider.cancelLeaveRequest(leaveRequestId);
    }

    public void deleteLeaveRequest(Integer leaveRequestId)
    {
        leaveRequestProvider.deleteLeaveRequest(leaveRequestId);
    }

    public LeaveRequest updateStatus(Integer leaveRequestId, LeaveRequestStatus status)
    {
        return leaveRequestProvider.updateStatus(leaveRequestId, status);
    }

    public LeaveRequest adminUpdateLeaveRequest(Integer leaveRequestId, LeaveRequestStatus status, String comment, LocalDate startDate, LocalDate endDate, Integer requestedDays)
    {
        return leaveRequestProvider.adminUpdateLeaveRequest(leaveRequestId, status, comment, startDate, endDate, requestedDays);
    }

    public LeaveRequest updateApprovedLeaveRequest(Integer leaveRequestId, LocalDate endDate, Integer requestedDays)
    {
        return leaveRequestProvider.updateApprovedLeaveRequest(leaveRequestId, endDate, requestedDays);
    }
}
