package gba.leave.provider;

import gba.leave.constants.LeaveTypeCode;
import gba.leave.entity.Company;
import gba.leave.entity.LeaveType;
import gba.leave.entity.LeaveTypeTemplate;
import gba.leave.exceptions.BusinessException;
import gba.leave.repository.LeaveTypeRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Component;

import java.util.List;
import java.util.stream.Collectors;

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

    public List<LeaveType> addLeaveTypesForCompany(Company company, List<LeaveTypeTemplate> templates)
    {
        List<LeaveType> leaveTypes = templates.stream().map(template -> {
            LeaveType leaveType = new LeaveType();
            leaveType.setName(template.getName());
            leaveType.setDefaultDays(template.getDefaultDays());
            leaveType.setCode(template.getCode());
            leaveType.setRequiresTracking(template.getRequiresTracking());
            leaveType.setCompany(company);
            leaveType.setLeaveTypeTemplate(template);
            return leaveType;
        }).collect(Collectors.toList());

        return leaveTypeRepository.saveAll(leaveTypes);
    }
}
