package gba.leave.service;

import gba.leave.entity.User;
import gba.leave.entity.UserLeaveBalance;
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

    public List<UserLeaveBalance> addUserLeaveBalancesForUser(User user)
    {
        return userLeaveBalanceProvider.addUserLeaveBalancesForUser(user);
    }
}
