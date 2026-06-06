package gba.leave.service;

import gba.leave.dto.RegisterRequest;
import gba.leave.entity.Company;
import gba.leave.entity.User;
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

    @Autowired
    UserLeaveBalanceService userLeaveBalanceService;

    @Autowired
    WorkLogService workLogService;

    public List<Company> getCompanies()
    {
        return companyProvider.getCompanies();
    }

    public Company updateCompany(Integer companyId, Company company)
    {
        return companyProvider.updateCompany(companyId, company);
    }

    @Transactional
    public Company addCompany(RegisterRequest request)
    {
        Company savedCompany = companyProvider.addCompany(request.getCompany());
        request.setCompany(savedCompany);
        User savedUser = userService.registerUser(request);
        freeDayService.addDefaultFreeDaysForCompany(savedCompany);
        leaveTypeService.addDefaultLeaveTypesForCompany(savedCompany);
        companySettingsService.addCompanySettingsForCompany(savedCompany);
        userLeaveBalanceService.addUserLeaveBalancesForUser(savedUser);
        workLogService.addWorkLogsForNext12MonthsForUser(savedUser);
        return savedCompany;
    }
}