package gba.leave.provider;

import gba.leave.constants.LeaveRequestStatus;
import gba.leave.entity.LeaveRequest;
import gba.leave.exceptions.BusinessException;
import gba.leave.repository.LeaveRequestRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Component;

import java.util.List;
import java.util.Optional;

@Component
public class LeaveRequestProvider {

    @Autowired
    LeaveRequestRepository leaveRequestRepository;

    public LeaveRequest getLeaveRequestById(Integer leaveRequestId)
    {
        return leaveRequestRepository.findById(leaveRequestId).orElseThrow(() -> new BusinessException("Data not found", "DATA_NOT_FOUND"));
    }

    public List<LeaveRequest> getLeaveRequestsByUserId(Integer userId)
    {
        return leaveRequestRepository.findLeaveRequestsByUserId(userId);
    }

    public LeaveRequest addLeaveRequest(LeaveRequest leaveRequest)
    {
        return leaveRequestRepository.save(leaveRequest);
    }

    public void deleteLeaveRequest(Integer leaveRequestId)
    {
        leaveRequestRepository.deleteById(leaveRequestId);
    }

    public LeaveRequest updateStatus(Integer leaveRequestId, LeaveRequestStatus status)
    {
        Optional<LeaveRequest> leaveRequestOptional = leaveRequestRepository.findById(leaveRequestId);
        if(leaveRequestOptional.isPresent())
        {
            LeaveRequest leaveRequest = leaveRequestOptional.get();
            leaveRequest.setStatus(status);
            return leaveRequestRepository.save(leaveRequest);
        }
        else {
            throw new BusinessException("Data not found", "DATA_NOT_FOUND");
        }

    }
}
