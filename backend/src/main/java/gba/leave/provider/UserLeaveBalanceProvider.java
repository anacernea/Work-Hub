package gba.leave.provider;

import gba.leave.entity.UserLeaveBalance;
import gba.leave.repository.UserLeaveBalanceRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Component;

import java.util.List;

@Component
public class UserLeaveBalanceProvider
{
    @Autowired
    UserLeaveBalanceRepository userLeaveBalanceRepository;

    public List<UserLeaveBalance> getUserLeaveBalances()
    {
        return userLeaveBalanceRepository.findAll();
    }

    public UserLeaveBalance addUserLeaveBalance(UserLeaveBalance userLeaveBalance)
    {
        return userLeaveBalanceRepository.save(userLeaveBalance);
    }
}
