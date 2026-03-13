package gba.leave.service;

import gba.leave.entity.FreeDay;
import gba.leave.provider.FreeDayProvider;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Component;

import java.util.List;

@Component
public class FreeDayService {

    @Autowired
    private FreeDayProvider freeDayProvider;

    public List<FreeDay> getFreeDays()
    {
        return freeDayProvider.getFreeDays();
    }
}
