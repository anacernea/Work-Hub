package gba.leave.provider;

import gba.leave.constants.LeaveTypeStatus;
import gba.leave.constants.UserLeaveBalanceType;
import gba.leave.constants.UserStatus;
import gba.leave.entity.*;
import gba.leave.exceptions.BusinessException;
import gba.leave.repository.LeaveTypeRepository;
import gba.leave.repository.UserLeaveBalanceRepository;
import gba.leave.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Component;

import java.time.LocalDate;
import java.time.Month;
import java.util.ArrayList;
import java.util.List;
import java.util.Optional;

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
        String adminEmail = SecurityContextHolder.getContext().getAuthentication().getName();
        User admin = userRepository.findByEmail(adminEmail)
                .orElseThrow(() -> new BusinessException("Userul nu exista", "USER_NOT_FOUND"));
        return userLeaveBalanceRepository.findByUser_Company(admin.getCompany());
    }

    public List<UserLeaveBalance> getUserLeaveBalancesByUserId(Integer userId)
    {
        return userLeaveBalanceRepository.findByUser_UserIdAndLeaveType_Status(userId, LeaveTypeStatus.ACTIV);
    }

    public List<UserLeaveBalance> addUserLeaveBalancesForUser(User user)
    {
        List<UserLeaveBalance> userLeaveBalances = new ArrayList<>();
        List<LeaveType> trackedLeaveTypes = leaveTypeRepository.findByCompanyAndRequiresTracking(user.getCompany(), true);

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

    public void updateUsedDays(Integer userId, LeaveType leaveType, Integer days)
    {
        int remaining = days;
        Integer leaveTypeId = leaveType.getLeaveTypeId();

        // FIFO: se consuma mai intai leave balances cu carryover cu expirare cea mai apropiata
        List<UserLeaveBalance> carryoverBalances = userLeaveBalanceRepository.findByUser_UserIdAndLeaveType_LeaveTypeIdAndTypeOrderByValidUntilAsc(userId, leaveTypeId, UserLeaveBalanceType.CARRYOVER);

        for (UserLeaveBalance carryover : carryoverBalances) {
            if (remaining <= 0) break;
            LocalDate today = LocalDate.now();
            if (today.isBefore(carryover.getValidFrom()) || today.isAfter(carryover.getValidUntil())) continue;
            int available = carryover.getGrantedDays() - carryover.getUsedDays();
            if (available <= 0) continue;
            int consumed = Math.min(available, remaining);
            carryover.setUsedDays(carryover.getUsedDays() + consumed);
            userLeaveBalanceRepository.save(carryover);
            remaining -= consumed;
        }

        // daca mai sunt zile ramase din concediu, se consuma din leave balance curent
        if (remaining > 0) {
            List<UserLeaveBalance> currentBalances = userLeaveBalanceRepository
                    .findByUser_UserIdAndLeaveType_LeaveTypeIdAndTypeOrderByValidUntilAsc(userId, leaveTypeId, UserLeaveBalanceType.CURRENT);

            if (currentBalances.isEmpty()) {
                throw new BusinessException("Nu exista balance curent pentru acest tip de concediu", "BALANCE_NOT_FOUND");
            }

            UserLeaveBalance current = currentBalances.get(0);
            LocalDate today = LocalDate.now();
            if (today.isBefore(current.getValidFrom()) || today.isAfter(current.getValidUntil())) {
                throw new BusinessException("Balance curent nu este valabil", "BALANCE_NOT_VALID");
            }
            int available = current.getGrantedDays() - current.getUsedDays();
            if (available - remaining > 0)
                current.setUsedDays(current.getUsedDays() + remaining);
            else if(leaveType.getAllowsNegativeBalance())
                current.setUsedDays(current.getUsedDays() + remaining);
            else
                throw new BusinessException("Numar zile concediu insuficient", "INSUFFICIENT_BALANCE");
            userLeaveBalanceRepository.save(current);
        }
    }

    public UserLeaveBalance updateUserLeaveBalance(Integer userLeaveBalanceId, Integer grantedDays, LocalDate validUntil)
    {
        UserLeaveBalance balance = userLeaveBalanceRepository.findById(userLeaveBalanceId)
                .orElseThrow(() -> new BusinessException("Balance negasit", "BALANCE_NOT_FOUND"));
        if (grantedDays != null) balance.setGrantedDays(grantedDays);
        if (validUntil != null) balance.setValidUntil(validUntil);
        return userLeaveBalanceRepository.save(balance);
    }

    //functie temporara, cred ca cel mai bine fac un istoric si zilele se pun la loc in user leave balance ul de unde au venit
    public void restoreUsedDays(Integer userId, LeaveType leaveType, Integer days)
    {
        int remaining = days;
        Integer leaveTypeId = leaveType.getLeaveTypeId();

        List<UserLeaveBalance> currentBalances = userLeaveBalanceRepository.findByUser_UserIdAndLeaveType_LeaveTypeIdAndTypeOrderByValidUntilAsc(userId, leaveTypeId, UserLeaveBalanceType.CURRENT);

        for (UserLeaveBalance current : currentBalances) {
            if (remaining <= 0) break;
            int restored = Math.min(current.getUsedDays(), remaining);
            current.setUsedDays(current.getUsedDays() - restored);
            userLeaveBalanceRepository.save(current);
            remaining -= restored;
        }

        if (remaining > 0) {
            List<UserLeaveBalance> carryoverBalances = userLeaveBalanceRepository
                    .findByUser_UserIdAndLeaveType_LeaveTypeIdAndTypeOrderByValidUntilAsc(userId, leaveTypeId, UserLeaveBalanceType.CARRYOVER);

            for (UserLeaveBalance carryover : carryoverBalances) {
                if (remaining <= 0) break;
                int restored = Math.min(carryover.getUsedDays(), remaining);
                carryover.setUsedDays(carryover.getUsedDays() - restored);
                userLeaveBalanceRepository.save(carryover);
                remaining -= restored;
            }
        }
    }
}
