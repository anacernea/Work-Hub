package gba.leave.service;

import gba.leave.entity.Company;
import gba.leave.entity.FreeDay;
import gba.leave.entity.FreeDayTemplate;
import gba.leave.provider.FreeDayProvider;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Component;

import java.util.List;
import java.util.stream.Collectors;

@Component
public class FreeDayService {

    @Autowired
    private FreeDayProvider freeDayProvider;

    @Autowired
    private FreeDayTemplateService freeDayTemplateService;

    public List<FreeDay> getFreeDays()
    {
        return freeDayProvider.getFreeDays();
    }

    public List<FreeDay> addFreeDaysForCompany(Company company)
    {
        return freeDayProvider.addFreeDaysForCompany(company, freeDayTemplateService.getFreeDayTemplates());
    }
}
