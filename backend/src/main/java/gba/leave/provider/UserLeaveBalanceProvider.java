package gba.leave.provider;

import gba.leave.constants.LeaveTypeStatus;
import gba.leave.constants.UserLeaveBalanceType;
import gba.leave.constants.UserStatus;
import gba.leave.entity.LeaveType;
import gba.leave.entity.User;
import gba.leave.entity.UserLeaveBalance;
import gba.leave.repository.LeaveTypeRepository;
import gba.leave.repository.UserLeaveBalanceRepository;
import gba.leave.repository.UserRepository;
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

    @Autowired
    UserRepository userRepository;

    public List<UserLeaveBalance> getUserLeaveBalances()
    {
        return userLeaveBalanceRepository.findAll();
    }

    public List<UserLeaveBalance> getUserLeaveBalancesByUserId(Integer userId)
    {
        return userLeaveBalanceRepository.findByUser_UserIdAndLeaveType_Status(userId, LeaveTypeStatus.ACTIV);
    }

    public List<UserLeaveBalance> addUserLeaveBalancesForUser(User user)
    {
        List<UserLeaveBalance> userLeaveBalances = new ArrayList<>();
        List<LeaveType> trackedLeaveTypes = leaveTypeRepository.findByRequiresTrackingTrue();

        if(user.isActive()) {
            for (LeaveType leaveType : trackedLeaveTypes) {
                if(userLeaveBalanceRepository.existsByUserAndLeaveTypeAndSourceYear(user, leaveType, LocalDate.now().getYear())) {
                    continue;
                }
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

    public List<UserLeaveBalance> addUserLeaveBalancesForLeaveType(LeaveType leaveType)
    {
        List<UserLeaveBalance> userLeaveBalances = new ArrayList<>();
        List<User> activeUsers = userRepository.findByStatus(UserStatus.ACTIV);

        for(User user : activeUsers) {
            if(userLeaveBalanceRepository.existsByUserAndLeaveTypeAndSourceYear(user, leaveType, LocalDate.now().getYear())) {
                continue;
            }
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
        return userLeaveBalanceRepository.saveAll(userLeaveBalances);
    }
}
