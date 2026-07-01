package gba.leave.provider;

import gba.leave.constants.LeaveTypeStatus;
import gba.leave.entity.Company;
import gba.leave.entity.LeaveType;
import gba.leave.entity.LeaveTypeTemplate;
import gba.leave.entity.User;
import gba.leave.exceptions.BusinessException;
import gba.leave.repository.LeaveTypeRepository;
import gba.leave.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Component;

import java.util.List;
import java.util.Optional;
import java.util.stream.Collectors;

@Component
public class LeaveTypeProvider {

    @Autowired
    private LeaveTypeRepository leaveTypeRepository;

    @Autowired
    private UserRepository userRepository;

    public List<LeaveType> getLeaveTypes()
    {
        Integer userId = (Integer) SecurityContextHolder.getContext().getAuthentication().getDetails();
        User user = userRepository.findById(userId).orElseThrow(() -> new BusinessException("Userul nu exista", "USER_NOT_FOUND"));
        return leaveTypeRepository.findByCompany(user.getCompany());
    }

    public List<LeaveType> getActiveLeaveTypes()
    {
        Integer userId = (Integer) SecurityContextHolder.getContext().getAuthentication().getDetails();
        User user = userRepository.findById(userId).orElseThrow(() -> new BusinessException("Userul nu exista", "USER_NOT_FOUND"));
        return leaveTypeRepository.findByCompanyAndStatus(user.getCompany(), LeaveTypeStatus.ACTIV);
    }

    public LeaveType getLeaveTypeById(Integer leaveTypeId)
    {
        return leaveTypeRepository.findById(leaveTypeId).orElseThrow(() -> new BusinessException("Data not found", "DATA_NOT_FOUND"));

    }

    public List<LeaveType> getLeaveTypesByRequiresTrackingTrue()
    {
        Integer userId = (Integer) SecurityContextHolder.getContext().getAuthentication().getDetails();
        User user = userRepository.findById(userId).orElseThrow(() -> new BusinessException("Userul nu exista", "USER_NOT_FOUND"));
        return leaveTypeRepository.findByCompanyAndRequiresTracking(user.getCompany(),  true);
    }

    public LeaveType addLeaveType(LeaveType leaveType)
    {
        Integer adminId = (Integer) SecurityContextHolder.getContext().getAuthentication().getDetails();
        User admin = userRepository.findById(adminId)
                .orElseThrow(() -> new BusinessException("Userul nu exista", "USER_NOT_FOUND"));
        leaveType.setCompany(admin.getCompany());
        leaveType.setLeaveTypeTemplate(null);

        return leaveTypeRepository.save(leaveType);
    }

    public List<LeaveType> addDefaultLeaveTypesForCompany(Company company, List<LeaveTypeTemplate> templates)
    {
        List<LeaveType> leaveTypes = templates.stream().map(template -> {
            LeaveType leaveType = new LeaveType();
            leaveType.setName(template.getName());
            leaveType.setDefaultDays(template.getDefaultDays());
            leaveType.setRequiresTracking(template.getRequiresTracking());
            leaveType.setAllowsCarryover(template.getAllowsCarryover());
            leaveType.setCarryoverExpirationMonths(template.getCarryoverExpirationMonths());
            leaveType.setAllowsNegativeBalance(template.getAllowsNegativeBalance());
            leaveType.setCompany(company);
            leaveType.setLeaveTypeTemplate(template);
            leaveType.setStatus(LeaveTypeStatus.ACTIV);
            return leaveType;
        }).collect(Collectors.toList());

        return leaveTypeRepository.saveAll(leaveTypes);
    }

    public LeaveType updateLeaveType(Integer leaveTypeId, LeaveType leaveType)
    {
        Optional<LeaveType> leaveTypeOptional = leaveTypeRepository.findById(leaveTypeId);
        if(leaveTypeOptional.isPresent())
        {
            LeaveType oldLeaveType = leaveTypeOptional.get();
            oldLeaveType.setName(leaveType.getName());
            oldLeaveType.setDefaultDays(leaveType.getDefaultDays());
            oldLeaveType.setRequiresTracking(leaveType.getRequiresTracking());
            oldLeaveType.setAllowsCarryover(leaveType.getAllowsCarryover());
            oldLeaveType.setCarryoverExpirationMonths(leaveType.getCarryoverExpirationMonths());
            oldLeaveType.setAllowsNegativeBalance(leaveType.getAllowsNegativeBalance());
            oldLeaveType.setCompany(leaveType.getCompany());
            oldLeaveType.setLeaveTypeTemplate(null);
            oldLeaveType.setStatus(leaveType.getStatus());
            return leaveTypeRepository.save(oldLeaveType);
        }
        else
        {
            throw new BusinessException("LeaveType not found", "LeaveType_NOT_FOUND");
        }
    }
}
