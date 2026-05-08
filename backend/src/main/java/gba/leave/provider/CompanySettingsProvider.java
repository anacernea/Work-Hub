package gba.leave.provider;

import gba.leave.constants.UserEmploymentType;
import gba.leave.entity.Company;
import gba.leave.entity.CompanySettings;
import gba.leave.exceptions.BusinessException;
import gba.leave.repository.CompanySettingsRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;

@Component
public class CompanySettingsProvider
{
    @Autowired
    CompanySettingsRepository companySettingsRepository;

    @Autowired
    private WorkLogProvider workLogProvider;

    @Value("${default-full-time-hours}")
    private Integer defaultFullTimeHours;

    @Value("${default-part-time-hours}")
    private Integer defaultPartTimeHours;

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

    public CompanySettings updateFullTimeHours(Integer companyId, Integer value)
    {
        CompanySettings settings = companySettingsRepository.findById(companyId)
                .orElseThrow(() -> new BusinessException("CompanySettings not found", "COMPANY_SETTINGS_NOT_FOUND"));
        settings.setFullTimeHours(value);
        CompanySettings saved = companySettingsRepository.save(settings);
        workLogProvider.updateWorkLogsFromTodayForCompany(companyId, UserEmploymentType.FULL_TIME, value);
        return saved;
    }

    public CompanySettings updatePartTimeHours(Integer companyId, Integer value)
    {
        CompanySettings settings = companySettingsRepository.findById(companyId)
                .orElseThrow(() -> new BusinessException("CompanySettings not found", "COMPANY_SETTINGS_NOT_FOUND"));
        settings.setPartTimeHours(value);
        CompanySettings saved = companySettingsRepository.save(settings);
        workLogProvider.updateWorkLogsFromTodayForCompany(companyId, UserEmploymentType.PART_TIME, value);
        return saved;
    }

    public CompanySettings addCompanySettingsForCompany(Company company)
    {
        CompanySettings companySettings = new CompanySettings();
        companySettings.setCompany(company);
        companySettings.setCalendarVisibleForEveryone(true);
        companySettings.setFullTimeHours(defaultFullTimeHours);
        companySettings.setPartTimeHours(defaultPartTimeHours);
        return companySettingsRepository.save(companySettings);
    }
}