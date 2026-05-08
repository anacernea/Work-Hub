package gba.leave.service;

import gba.leave.entity.LeaveType;
import gba.leave.entity.User;
import gba.leave.entity.UserLeaveBalance;
import java.time.LocalDate;
import gba.leave.provider.UserLeaveBalanceProvider;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Component;

import java.util.List;

@Component
public class UserLeaveBalanceService
{
    @Autowired
    UserLeaveBalanceProvider userLeaveBalanceProvider;

    public List<UserLeaveBalance> getUserLeaveBalances()
    {
        return userLeaveBalanceProvider.getUserLeaveBalances();
    }

    public List<UserLeaveBalance> getUserLeaveBalancesByUserId(Integer userId)
    {
        return userLeaveBalanceProvider.getUserLeaveBalancesByUserId(userId);
    }

    public List<UserLeaveBalance> addUserLeaveBalancesForUser(User user)
    {
        return userLeaveBalanceProvider.addUserLeaveBalancesForUser(user);
    }

    public List<UserLeaveBalance> addUserLeaveBalancesForLeaveType(LeaveType leaveType)
    {
        return userLeaveBalanceProvider.addUserLeaveBalancesForLeaveType(leaveType);
    }

    public void updateUsedDays(Integer userId, LeaveType leaveType, Integer days, Integer leaveRequestId)
    {
        userLeaveBalanceProvider.updateUsedDays(userId, leaveType, days, leaveRequestId);
    }

    public void restoreUsedDays(Integer leaveRequestId)
    {
        userLeaveBalanceProvider.restoreUsedDays(leaveRequestId);
    }

    public UserLeaveBalance updateUserLeaveBalance(Integer userLeaveBalanceId, Integer grantedDays, LocalDate validUntil)
    {
        return userLeaveBalanceProvider.updateUserLeaveBalance(userLeaveBalanceId, grantedDays, validUntil);
    }

    public void restorePartialUsedDays(Integer leaveRequestId, Integer days)
    {
        userLeaveBalanceProvider.restorePartialUsedDays(leaveRequestId, days);
    }
}
