package gba.leave.provider;

import gba.leave.entity.Company;
import gba.leave.entity.FreeDay;
import gba.leave.entity.FreeDayTemplate;
import gba.leave.entity.User;
import gba.leave.exceptions.BusinessException;
import gba.leave.repository.FreeDayRepository;
import gba.leave.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Component;

import java.util.List;
import java.util.stream.Collectors;

@Component
public class FreeDayProvider {

    @Autowired
    FreeDayRepository freeDayRepository;

    @Autowired
    UserRepository userRepository;

    public List<FreeDay> getFreeDays(){
        return freeDayRepository.findAll();
    }

    public FreeDay addFreeDay(FreeDay freeDay)
    {
        String adminEmail = SecurityContextHolder.getContext().getAuthentication().getName();
        User admin = userRepository.findByEmail(adminEmail)
                .orElseThrow(() -> new BusinessException("Userul nu exista", "USER_NOT_FOUND"));
        freeDay.setCompany(admin.getCompany());
        freeDay.setFreeDayTemplate(null);

        return freeDayRepository.save(freeDay);
    }

    public List<FreeDay> addDefaultFreeDaysForCompany(Company company, List<FreeDayTemplate> templates)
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
