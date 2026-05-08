package gba.leave.service;

import gba.leave.entity.Company;
import gba.leave.entity.CompanySettings;
import gba.leave.provider.CompanySettingsProvider;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Component;

@Component
public class CompanySettingsService
{
    @Autowired
    CompanySettingsProvider companySettingsProvider;

    public CompanySettings getCompanySettingsByCompanyId(Integer companyId)
    {
        return companySettingsProvider.getCompanySettingsByCompanyId(companyId);
    }

    public CompanySettings updateCalendarVisibleForEveryone(Integer companyId, Boolean value)
    {
        return companySettingsProvider.updateCalendarVisibleForEveryone(companyId, value);
    }

    public CompanySettings updateFullTimeHours(Integer companyId, Integer value)
    {
        return companySettingsProvider.updateFullTimeHours(companyId, value);
    }

    public CompanySettings updatePartTimeHours(Integer companyId, Integer value)
    {
        return companySettingsProvider.updatePartTimeHours(companyId, value);
    }

    public CompanySettings addCompanySettingsForCompany(Company company)
    {
        return companySettingsProvider.addCompanySettingsForCompany(company);
    }
}