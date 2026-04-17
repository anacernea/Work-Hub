package gba.leave.service;

import gba.leave.entity.LeaveTypeTemplate;
import gba.leave.provider.LeaveTypeTemplateProvider;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Component;

import java.util.List;

@Component
public class LeaveTypeTemplateService
{
    @Autowired
    LeaveTypeTemplateProvider leaveTypeTemplateProvider;

    public List<LeaveTypeTemplate> getLeaveTypeTemplates()
    {
        return leaveTypeTemplateProvider.getLeaveTypeTemplates();
    }
}