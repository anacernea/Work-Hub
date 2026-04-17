package gba.leave.provider;

import gba.leave.entity.Company;
import gba.leave.entity.CompanySettings;
import gba.leave.repository.CompanySettingsRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Component;

@Component
public class CompanySettingsProvider
{
    @Autowired
    CompanySettingsRepository companySettingsRepository;

    public CompanySettings getCompanySettingsByCompanyId(Integer companyId)
    {
        return companySettingsRepository.findById(companyId).orElse(null);
    }

    public CompanySettings addCompanySettingsForCompany(Company company)
    {
        CompanySettings companySettings = new CompanySettings();
        companySettings.setCompany(company);
        companySettings.setCalendarVisibleForEveryone(true);
        companySettings.setManagerLeaveApprovalFlow(true);
        return companySettingsRepository.save(companySettings);
    }
}