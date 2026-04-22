package gba.leave.provider;

import gba.leave.constants.UserLeaveBalanceType;
import gba.leave.entity.LeaveType;
import gba.leave.entity.User;
import gba.leave.entity.UserLeaveBalance;
import gba.leave.repository.LeaveTypeRepository;
import gba.leave.repository.UserLeaveBalanceRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Component;

import java.time.LocalDate;
import java.time.Month;
import java.util.ArrayList;
import java.util.List;

@Component
public class UserLeaveBalanceProvider
{
    @Autowired
    UserLeaveBalanceRepository userLeaveBalanceRepository;

    @Autowired
    LeaveTypeRepository leaveTypeRepository;

    public List<UserLeaveBalance> getUserLeaveBalances()
    {
        return userLeaveBalanceRepository.findAll();
    }

    public List<UserLeaveBalance> addUserLeaveBalancesForUser(User user)
    {
        List<UserLeaveBalance> userLeaveBalances = new ArrayList<>();
        List<LeaveType> trackedLeaveTypes = leaveTypeRepository.findByRequiresTrackingTrue();

        if(user.isActive()) {
            for (LeaveType leaveType : trackedLeaveTypes) {
                UserLeaveBalance userLeaveBalance = new UserLeaveBalance();
                userLeaveBalance.setUser(user);
                userLeaveBalance.setLeaveType(leaveType);
                userLeaveBalance.setSourceYear(LocalDate.now().getYear());
                userLeaveBalance.setType(UserLeaveBalanceType.CURRENT);
                userLeaveBalance.setGrantedDays(leaveType.getDefaultDays());
                userLeaveBalance.setUsedDays(0);
                userLeaveBalance.setValidFrom(LocalDate.now());
                userLeaveBalance.setValidUntil(LocalDate.of(LocalDate.now().getYear(), Month.DECEMBER, 31));
                userLeaveBalances.add(userLeaveBalance);
            }
        }

        return userLeaveBalanceRepository.saveAll(userLeaveBalances);
    }
}
