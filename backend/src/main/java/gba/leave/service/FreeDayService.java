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

    public FreeDay addFreeDay(FreeDay freeDay)
    {
        return freeDayProvider.addFreeDay(freeDay);
    }
    public List<FreeDay> addDefaultFreeDaysForCompany(Company company)
    {
        return freeDayProvider.addDefaultFreeDaysForCompany(company, freeDayTemplateService.getFreeDayTemplates());
    }

    public FreeDay updateFreeDay(Integer freeDayId, FreeDay freeDay)
    {
        return freeDayProvider.updateFreeDay(freeDayId, freeDay);
    }

    public void deleteFreeDay(Integer freeDayId)
    {
        freeDayProvider.deleteFreeDay(freeDayId);
    }
}
