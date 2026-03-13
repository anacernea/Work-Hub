package gba.leave.provider;

import gba.leave.constants.LeaveTypeCode;
import gba.leave.entity.LeaveType;
import gba.leave.exceptions.BusinessException;
import gba.leave.repository.LeaveTypeRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Component;

import java.util.List;

@Component
public class LeaveTypeProvider {

    @Autowired
    private LeaveTypeRepository leaveTypeRepository;

    public List<LeaveType> getLeaveTypes()
    {
        return leaveTypeRepository.findAll();
    }

    public LeaveType getLeaveTypeById(Integer leaveTypeId)
    {
        return leaveTypeRepository.findById(leaveTypeId).orElseThrow(() -> new BusinessException("Data not found", "DATA_NOT_FOUND"));

    }

    public LeaveType getLeaveTypeByCode(LeaveTypeCode code)
    {
        return leaveTypeRepository.findByCode(code);
    }

    public List<LeaveType> getLeaveTypesByRequiresTrackingTrue()
    {
        return leaveTypeRepository.findByRequiresTrackingTrue();
    }
}
