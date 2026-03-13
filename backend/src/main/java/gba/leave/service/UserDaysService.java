package gba.leave.service;

import gba.leave.entity.User;
import gba.leave.entity.UserDays;
import gba.leave.provider.UserDaysProvider;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Component;

import java.util.List;
import java.util.Set;


@Component
public class UserDaysService
{
    @Autowired
    UserDaysProvider userDaysProvider;

    public List<UserDays> getUserDays() { return userDaysProvider.getUserDays();}

    public UserDays getUserDaysById(Integer userId, Integer leaveTypeId, Integer year) {return userDaysProvider.getUserDaysById(userId, leaveTypeId,   year);}

    public List<UserDays> getUserDaysByLeaveTypeIdAndYear(Integer leaveTypeId, Integer year){return userDaysProvider.getUserDaysByLeaveTypeIdAndYear(leaveTypeId, year);}
    public UserDays updateUsedDays(Integer userId, Integer leaveTypeId, Integer year, Integer days, Boolean isIncrement)   //update automat an curent
    {
        return userDaysProvider.updateUsedDays(userId, leaveTypeId, year, days, isIncrement);
    }

    public Set<Integer> getYears() {return userDaysProvider.getYears();}

    public List<UserDays> addUserDaysForYear(Integer year)
    {
        return userDaysProvider.addUserDaysForYear(year);
    }
    public List<UserDays> updatePastDaysForYear(Integer year) {
        return userDaysProvider.updatePastDaysForYear(year);
    }

    public UserDays updateCurrentDays(Integer userId, Integer leaveTypeId, Integer year, Integer days)
    {
        return userDaysProvider.updateCurrentDays(userId, leaveTypeId, year, days);
    }

    public List<UserDays> addUserDaysForYearForUser(Integer year, User user)
    {
        return  userDaysProvider.addUserDaysForYearForUser(year, user);
    }
}
