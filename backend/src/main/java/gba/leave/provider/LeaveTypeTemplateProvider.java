package gba.leave.provider;

import gba.leave.entity.LeaveTypeTemplate;
import gba.leave.repository.LeaveTypeTemplateRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Component;

import java.util.List;

@Component
public class LeaveTypeTemplateProvider
{
    @Autowired
    LeaveTypeTemplateRepository leaveTypeTemplateRepository;

    public List<LeaveTypeTemplate> getLeaveTypeTemplates()
    {
        return leaveTypeTemplateRepository.findAll();
    }
}