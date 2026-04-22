package gba.leave.service;

import gba.leave.constants.LeaveTypeCode;
import gba.leave.entity.Company;
import gba.leave.entity.LeaveType;
import gba.leave.provider.LeaveTypeProvider;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Component;

import java.util.List;

@Component
public class LeaveTypeService {

    @Autowired
    private LeaveTypeProvider leaveTypeProvider;

    @Autowired
    private LeaveTypeTemplateService leaveTypeTemplateService;

    public List<LeaveType> getLeaveTypes()
    {
        return leaveTypeProvider.getLeaveTypes();
    }

    public List<LeaveType> getActiveLeaveTypes(){return leaveTypeProvider.getActiveLeaveTypes();}

    public LeaveType getLeaveTypeById(Integer leaveTypeId)
    {
        return leaveTypeProvider.getLeaveTypeById(leaveTypeId);
    }

    public LeaveType getLeaveTypeByCode(LeaveTypeCode code)
    {
        return leaveTypeProvider.getLeaveTypeByCode(code);
    }

    public List<LeaveType> getLeaveTypesByRequiresTrackingTrue()
    {
        return leaveTypeProvider.getLeaveTypesByRequiresTrackingTrue();
    }

    public LeaveType addLeaveType(LeaveType leaveType)
    {
        return leaveTypeProvider.addLeaveType(leaveType);
    }

    public List<LeaveType> addDefaultLeaveTypesForCompany(Company company)
    {
        return leaveTypeProvider.addDefaultLeaveTypesForCompany(company, leaveTypeTemplateService.getLeaveTypeTemplates());
    }
    public LeaveType updateLeaveType(Integer leaveTypeId, LeaveType leaveType)
        {
        return leaveTypeProvider.updateLeaveType(leaveTypeId, leaveType);
        }
}
