package gba.leave.service;

import gba.leave.entity.FreeDayTemplate;
import gba.leave.provider.FreeDayTemplateProvider;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Component;

import java.util.List;

@Component
public class FreeDayTemplateService
{
    @Autowired
    FreeDayTemplateProvider freeDayTemplateProvider;

    public List<FreeDayTemplate> getFreeDayTemplates()
    {
        return freeDayTemplateProvider.getFreeDayTemplates();
    }
}