package gba.leave.provider;

import gba.leave.entity.FreeDayTemplate;
import gba.leave.repository.FreeDayTemplateRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Component;

import java.util.List;

@Component
public class FreeDayTemplateProvider
{
    @Autowired
    FreeDayTemplateRepository freeDayTemplateRepository;

    public List<FreeDayTemplate> getFreeDayTemplates()
    {
        return freeDayTemplateRepository.findAll();
    }
}