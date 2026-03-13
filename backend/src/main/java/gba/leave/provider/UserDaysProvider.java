package gba.leave.provider;

import gba.leave.constants.LeaveTypeCode;
import gba.leave.constants.UserStatus;
import gba.leave.entity.LeaveType;
import gba.leave.entity.User;
import gba.leave.entity.UserDays;
import gba.leave.entity.UserDaysId;
import gba.leave.exceptions.BusinessException;
import gba.leave.repository.LeaveTypeRepository;
import gba.leave.repository.UserDaysRepository;
import gba.leave.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;

import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;
import java.util.Set;
import java.util.Optional;


@Component
public class UserDaysProvider
{
    @Autowired
    UserDaysRepository userDaysRepository;

    @Autowired
    UserRepository userRepository;

    @Autowired
    LeaveTypeRepository leaveTypeRepository;

    public List<UserDays> getUserDays()
    {
        List<UserDays> userDays = userDaysRepository.findAll();

        return userDays;
    }

    public UserDays getUserDaysById(Integer userId, Integer leaveTypeId, Integer year)
    {
        UserDaysId id = new UserDaysId(userId, leaveTypeId, year);
        Optional<UserDays> userDaysOptional = userDaysRepository.findById(id);
        if(userDaysOptional.isPresent()) {
            UserDays userDays = userDaysOptional.get();
            return userDays;
        }
        else{
            throw new BusinessException("Data not found", "DATA_NOT_FOUND");
        }

    }
    public List<UserDays> getUserDaysByLeaveTypeIdAndYear(Integer leaveTypeId, Integer year)
    {
        return userDaysRepository.findByLeaveType_LeaveTypeIdAndYear(leaveTypeId, year);
    }
    public UserDays updateUsedDays(Integer userId, Integer leaveTypeId, Integer year, Integer days, Boolean isIncrement)   //update automat an curent
    {
        UserDaysId id = new UserDaysId(userId, leaveTypeId, year);
        Optional<UserDays> userDaysOptional = userDaysRepository.findById(id);
        if(userDaysOptional.isPresent())
        {
            UserDays userDays = userDaysOptional.get();
            if (isIncrement) {
                userDays.setUsedDays(userDays.getUsedDays() + days);
            } else {
                userDays.setUsedDays(userDays.getUsedDays() - days);
            }
            return userDaysRepository.save(userDays);
        }
        else
        {
            throw new BusinessException("Data not found", "DATA_NOT_FOUND");
        }
    }

    public UserDays updateCurrentDays(Integer userId, Integer leaveTypeId, Integer year, Integer days)
    {
        UserDaysId id = new UserDaysId(userId, leaveTypeId, year);
        Optional<UserDays> userDaysOptional = userDaysRepository.findById(id);
        if(userDaysOptional.isPresent()) {
            UserDays userDays = userDaysOptional.get();
            userDays.setCurrentDays(days);
            return userDaysRepository.save(userDays);
        }
        else {
            throw new BusinessException("Data not found", "DATA_NOT_FOUND");
        }
    }

    public Set<Integer> getYears()
    {
        return userDaysRepository.findDistinctYears();
    }

    //@Scheduled(cron = "0 0 1 1 7 *") //cu 6 luni inainte de inceputul anului (in iulie) - pt cereri din anul urmator
    public void scheduleAddUserDaysForNextYear()
    {
        Integer currentYear = LocalDate.now().getYear();
        addUserDaysForYear(currentYear + 1);
    }

    //@Scheduled(cron = "0 0 1 1 1 *") //la inceputul anului
    public void scheduleUpdatePastDaysForNextYear()
    {
        Integer currentYear = LocalDate.now().getYear();
        updatePastDaysForYear(currentYear);
    }

    public List<UserDays> addUserDaysForYear(Integer year)
    {
        List<UserDays> newUserDays = new ArrayList<>();
        List<User> users = userRepository.findByStatus(UserStatus.ACTIV);
        List<LeaveType> trackedLeaveTypes = leaveTypeRepository.findByRequiresTrackingTrue();

        for (User user : users)
        {
            if(user.isActive())
            {
                for (LeaveType leaveType : trackedLeaveTypes)
                {
                    Integer leaveTypeId = leaveType.getLeaveTypeId();
                    UserDaysId id = new UserDaysId(user.getUserId(), leaveTypeId, year);

                    if (userDaysRepository.existsById(id)) {
                        continue;
                    }

                    UserDays ud = new UserDays();
                    ud.setUser(user);
                    ud.setLeaveType(leaveType);
                    ud.setYear(year);
                    ud.setPastDays(0);
                    ud.setUsedDays(0);
                    ud.setCurrentDays(leaveType.getDefaultDays() != null ? leaveType.getDefaultDays() : 0);

                    newUserDays.add(ud);
                }
            }

        }
        return userDaysRepository.saveAll(newUserDays);

    }

    public List<UserDays> updatePastDaysForYear(Integer year) //de testat
    {
        List<User> users = userRepository.findByStatus(UserStatus.ACTIV);
        List<UserDays> updatedUserDays = new ArrayList<>();
        Integer leaveTypeId = leaveTypeRepository.findByCode(LeaveTypeCode.ODIHNA).getLeaveTypeId();

        for (User user : users)
        {
            if(user.isActive())
            {
                UserDaysId userDaysId = new UserDaysId(user.getUserId(), leaveTypeId, year);
                Optional<UserDays> userDaysOptional = userDaysRepository.findById(userDaysId);

                if (userDaysOptional.isPresent()) {
                    UserDays userDays = userDaysOptional.get();
                    UserDaysId oldUserDaysId = new UserDaysId(user.getUserId(), leaveTypeId, year - 1);
                    Optional<UserDays> oldUserDaysOptional = userDaysRepository.findById(oldUserDaysId);

                    Integer remainingDays = 0;
                    if (oldUserDaysOptional.isPresent()) {
                        UserDays oldUserDays = oldUserDaysOptional.get();
                        remainingDays = oldUserDays.getCurrentDays() - oldUserDays.getUsedDays(); //vezi cazul in care e negativ
                    }

                    userDays.setPastDays(remainingDays);
                    updatedUserDays.add(userDays);
                    userDaysRepository.save(userDays);

                }
            }
        }
        return updatedUserDays;
    }

    public List<UserDays> addUserDaysForYearForUser(Integer year, User user)
    {
        List<UserDays> newUserDays = new ArrayList<>();
        List<LeaveType> trackedLeaveTypes = leaveTypeRepository.findByRequiresTrackingTrue();

        if(user.isActive())
        {
            for (LeaveType leaveType : trackedLeaveTypes) {
                Integer leaveTypeId = leaveType.getLeaveTypeId();
                UserDaysId id = new UserDaysId(user.getUserId(), leaveTypeId, year);

                if (userDaysRepository.existsById(id)) {
                    continue;
                }

                UserDays ud = new UserDays();
                ud.setUser(user);
                ud.setLeaveType(leaveType);
                ud.setYear(year);
                ud.setPastDays(0);
                ud.setUsedDays(0);
                ud.setCurrentDays(leaveType.getDefaultDays() != null ? leaveType.getDefaultDays() : 0);

                newUserDays.add(ud);
            }
        }

        return userDaysRepository.saveAll(newUserDays);

    }
}
