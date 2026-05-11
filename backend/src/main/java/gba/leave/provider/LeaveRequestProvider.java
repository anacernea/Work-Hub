package gba.leave.provider;

import gba.leave.constants.LeaveRequestStatus;
import gba.leave.entity.LeaveRequest;
import gba.leave.exceptions.BusinessException;
import gba.leave.repository.LeaveRequestRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Component;

import java.time.LocalDate;
import java.time.LocalDateTime;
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

    public List<LeaveRequest> getLeaveRequestsByApproverId(Integer approverId)
    {
        return leaveRequestRepository.findLeaveRequestsByApproverId(approverId);
    }

    public List<LeaveRequest> getLeaveRequestsByCompanyId(Integer companyId)
    {
        return leaveRequestRepository.findLeaveRequestsByCompanyId(companyId);
    }

    public LeaveRequest addLeaveRequest(LeaveRequest leaveRequest)
    {
        boolean overlaps = leaveRequestRepository.existsOverlappingRequest(leaveRequest.getUser().getUserId(), leaveRequest.getStartDate(), leaveRequest.getEndDate());
        if (overlaps) {
            throw new BusinessException("Ai deja un concediu în această perioadă.", "OVERLAP_EXISTS");
        }
        return leaveRequestRepository.save(leaveRequest);
    }

    public LeaveRequest updateLeaveRequest(Integer leaveRequestId, LeaveRequestStatus status, String comment)
    {
        LeaveRequest leaveRequest = leaveRequestRepository.findById(leaveRequestId)
                .orElseThrow(() -> new BusinessException("Data not found", "DATA_NOT_FOUND"));
        leaveRequest.setStatus(status);
        leaveRequest.setComment(comment);
        if (status == LeaveRequestStatus.APPROVED) {
            leaveRequest.setApprovedAt(LocalDateTime.now());
        } else if (status == LeaveRequestStatus.REJECTED) {
            leaveRequest.setRejectedAt(LocalDateTime.now());
        }
        return leaveRequestRepository.save(leaveRequest);
    }

    public void cancelLeaveRequest(Integer leaveRequestId)
    {
        LeaveRequest leaveRequest = leaveRequestRepository.findById(leaveRequestId)
                .orElseThrow(() -> new BusinessException("Data not found", "DATA_NOT_FOUND"));
        leaveRequest.setStatus(LeaveRequestStatus.CANCELLED);
        leaveRequestRepository.save(leaveRequest);
    }

    public void deleteLeaveRequest(Integer leaveRequestId)
    {
        leaveRequestRepository.deleteById(leaveRequestId);
    }

    public LeaveRequest adminUpdateLeaveRequest(Integer leaveRequestId, LeaveRequestStatus status, String comment, LocalDate startDate, LocalDate endDate, Integer requestedDays)
    {
        LeaveRequest leaveRequest = leaveRequestRepository.findById(leaveRequestId)
                .orElseThrow(() -> new BusinessException("Data not found", "DATA_NOT_FOUND"));
        leaveRequest.setStatus(status);
        leaveRequest.setComment(comment);
        leaveRequest.setStartDate(startDate);
        leaveRequest.setEndDate(endDate);
        leaveRequest.setRequestedDays(requestedDays);
        if (status == LeaveRequestStatus.APPROVED) {
            leaveRequest.setApprovedAt(LocalDateTime.now());
            leaveRequest.setRejectedAt(null);
        } else if (status == LeaveRequestStatus.REJECTED) {
            leaveRequest.setRejectedAt(LocalDateTime.now());
            leaveRequest.setApprovedAt(null);
        }
        return leaveRequestRepository.save(leaveRequest);
    }

    public LeaveRequest updateApprovedLeaveRequest(Integer leaveRequestId, LocalDate endDate, Integer requestedDays)
    {
        LeaveRequest leaveRequest = leaveRequestRepository.findById(leaveRequestId)
                .orElseThrow(() -> new BusinessException("Data not found", "DATA_NOT_FOUND"));
        leaveRequest.setEndDate(endDate);
        leaveRequest.setRequestedDays(requestedDays);
        return leaveRequestRepository.save(leaveRequest);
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
