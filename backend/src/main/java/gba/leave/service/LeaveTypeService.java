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

    public List<LeaveType> addLeaveTypesForCompany(Company company)
    {
        return leaveTypeProvider.addLeaveTypesForCompany(company, leaveTypeTemplateService.getLeaveTypeTemplates());
    }
}
