package gba.leave.provider;

import gba.leave.entity.FreeDay;
import gba.leave.repository.FreeDayRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Component;

import java.util.List;

@Component
public class FreeDayProvider {

    @Autowired
    FreeDayRepository freeDayRepository;

    public List<FreeDay> getFreeDays(){
        return freeDayRepository.findAll();
    }
}
