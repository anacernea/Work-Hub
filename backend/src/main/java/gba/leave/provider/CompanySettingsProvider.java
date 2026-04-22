package gba.leave.provider;

import gba.leave.entity.Company;
import gba.leave.entity.CompanySettings;
import gba.leave.exceptions.BusinessException;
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

    public CompanySettings updateCalendarVisibleForEveryone(Integer companyId, Boolean value)
    {
        CompanySettings settings = companySettingsRepository.findById(companyId)
                .orElseThrow(() -> new BusinessException("CompanySettings not found", "COMPANY_SETTINGS_NOT_FOUND"));
        settings.setCalendarVisibleForEveryone(value);
        return companySettingsRepository.save(settings);
    }

    public CompanySettings updateManagerLeaveApprovalFlow(Integer companyId, Boolean value)
    {
        CompanySettings settings = companySettingsRepository.findById(companyId)
                .orElseThrow(() -> new BusinessException("CompanySettings not found", "COMPANY_SETTINGS_NOT_FOUND"));
        settings.setManagerLeaveApprovalFlow(value);
        return companySettingsRepository.save(settings);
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