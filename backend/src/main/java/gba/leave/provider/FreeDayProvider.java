package gba.leave.provider;

import gba.leave.entity.Company;
import gba.leave.entity.FreeDay;
import gba.leave.entity.FreeDayTemplate;
import gba.leave.repository.FreeDayRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Component;

import java.util.List;
import java.util.stream.Collectors;

@Component
public class FreeDayProvider {

    @Autowired
    FreeDayRepository freeDayRepository;

    public List<FreeDay> getFreeDays(){
        return freeDayRepository.findAll();
    }

    public List<FreeDay> addFreeDaysForCompany(Company company, List<FreeDayTemplate> templates)
    {
        List<FreeDay> freeDays = templates.stream().map(template -> {
            FreeDay freeDay = new FreeDay();
            freeDay.setName(template.getName());
            freeDay.setDate(template.getDate());
            freeDay.setCompany(company);
            freeDay.setFreeDayTemplate(template);
            return freeDay;
        }).collect(Collectors.toList());
        return freeDayRepository.saveAll(freeDays);
    }
}
