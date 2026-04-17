package gba.leave.service;

import gba.leave.dto.RegisterRequest;
import gba.leave.entity.Company;
import gba.leave.provider.CompanyProvider;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Component;

import javax.transaction.Transactional;
import java.util.List;

@Component
public class CompanyService
{
    @Autowired
    CompanyProvider companyProvider;

    @Autowired
    UserService userService;

    @Autowired
    FreeDayService freeDayService;

    @Autowired
    LeaveTypeService leaveTypeService;

    @Autowired
    CompanySettingsService companySettingsService;

    public List<Company> getCompanies()
    {
        return companyProvider.getCompanies();
    }

    @Transactional
    public Company addCompany(RegisterRequest request)
    {
        Company savedCompany = companyProvider.addCompany(request.getCompany());
        request.setCompany(savedCompany);
        userService.registerUser(request);
        freeDayService.addDefaultFreeDaysForCompany(savedCompany);
        leaveTypeService.addDefaultLeaveTypesForCompany(savedCompany);
        companySettingsService.addCompanySettingsForCompany(savedCompany);
        return savedCompany;
    }
}