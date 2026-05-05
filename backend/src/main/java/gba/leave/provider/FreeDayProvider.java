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

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;
import java.util.stream.Collectors;

@Component
public class FreeDayProvider {

    @Autowired
    FreeDayRepository freeDayRepository;

    @Autowired
    UserRepository userRepository;

    @Autowired
    WorkLogProvider workLogProvider;

    public List<FreeDay> getFreeDays()
    {
        String userEmail = SecurityContextHolder.getContext().getAuthentication().getName();
        User user  = userRepository.findByEmail(userEmail).orElseThrow(() -> new BusinessException("Userul nu exista", "USER_NOT_FOUND"));
        return freeDayRepository.findByCompany(user.getCompany());
        //return freeDayRepository.findAll();
    }

    public FreeDay addFreeDay(FreeDay freeDay)
    {
        String adminEmail = SecurityContextHolder.getContext().getAuthentication().getName();
        User admin = userRepository.findByEmail(adminEmail)
                .orElseThrow(() -> new BusinessException("Userul nu exista", "USER_NOT_FOUND"));
        freeDay.setCompany(admin.getCompany());
        freeDay.setFreeDayTemplate(null);

        FreeDay saved = freeDayRepository.save(freeDay);
        workLogProvider.updateWorkLogsForFreeDay(saved.getDate(), saved.getCompany(), true);
        return saved;
    }

    public FreeDay updateFreeDay(Integer freeDayId, FreeDay freeDay)
    {
        Optional<FreeDay> freeDayOptional = freeDayRepository.findById(freeDayId);
        if (freeDayOptional.isPresent())
        {
            FreeDay oldFreeDay = freeDayOptional.get();
            LocalDate oldDate = oldFreeDay.getDate();
            Company company = oldFreeDay.getCompany();

            oldFreeDay.setName(freeDay.getName());
            oldFreeDay.setDate(freeDay.getDate());
            oldFreeDay.setFreeDayTemplate(null);
            FreeDay saved = freeDayRepository.save(oldFreeDay);

            if (!oldDate.equals(freeDay.getDate())) {
                workLogProvider.updateWorkLogsForFreeDay(oldDate, company, false);
                workLogProvider.updateWorkLogsForFreeDay(freeDay.getDate(), company, true);
            }
            return saved;
        }
        else
        {
            throw new BusinessException("FreeDay not found", "FREE_DAY_NOT_FOUND");
        }
    }

    public void deleteFreeDay(Integer freeDayId)
    {
        FreeDay freeDay = freeDayRepository.findById(freeDayId)
                .orElseThrow(() -> new BusinessException("FreeDay not found", "FREE_DAY_NOT_FOUND"));
        LocalDate date = freeDay.getDate();
        Company company = freeDay.getCompany();
        freeDayRepository.deleteById(freeDayId);
        workLogProvider.updateWorkLogsForFreeDay(date, company, false);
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
