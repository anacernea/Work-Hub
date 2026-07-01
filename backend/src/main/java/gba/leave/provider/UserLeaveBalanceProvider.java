package gba.leave.provider;

import gba.leave.constants.LeaveTypeStatus;
import gba.leave.constants.UserLeaveBalanceType;
import gba.leave.constants.UserStatus;
import gba.leave.entity.*;
import gba.leave.exceptions.BusinessException;
import gba.leave.repository.LeaveRequestBalanceUsageRepository;
import gba.leave.repository.LeaveTypeRepository;
import gba.leave.repository.UserLeaveBalanceRepository;
import gba.leave.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Component;

import javax.transaction.Transactional;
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
    LeaveRequestBalanceUsageRepository leaveRequestBalanceUsageRepository;

    @Autowired
    LeaveTypeRepository leaveTypeRepository;

    @Autowired
    UserRepository userRepository;

    public List<UserLeaveBalance> getUserLeaveBalances()
    {
        Integer adminId = (Integer) SecurityContextHolder.getContext().getAuthentication().getDetails();
        User admin = userRepository.findById(adminId)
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

    public void updateUsedDays(Integer userId, LeaveType leaveType, Integer days, Integer leaveRequestId)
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
            saveUsageRecord(leaveRequestId, carryover, consumed);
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
            if (available - remaining >= 0)
                current.setUsedDays(current.getUsedDays() + remaining);
            else if(leaveType.getAllowsNegativeBalance())
                current.setUsedDays(current.getUsedDays() + remaining);
            else
                throw new BusinessException("Numar zile concediu insuficient", "INSUFFICIENT_BALANCE");
            userLeaveBalanceRepository.save(current);
            saveUsageRecord(leaveRequestId, current, remaining);
        }
    }

    private void saveUsageRecord(Integer leaveRequestId, UserLeaveBalance balance, int days)
    {
        LeaveRequest leaveRequest = new LeaveRequest();
        leaveRequest.setLeaveRequestId(leaveRequestId);
        LeaveRequestBalanceUsage usage = new LeaveRequestBalanceUsage();
        usage.setLeaveRequest(leaveRequest);
        usage.setUserLeaveBalance(balance);
        usage.setUsedDays(days);
        leaveRequestBalanceUsageRepository.save(usage);
    }

    public void restoreOneDayFromLeaveRequest(Integer leaveRequestId) {
        List<LeaveRequestBalanceUsage> usages = leaveRequestBalanceUsageRepository.findByLeaveRequest_LeaveRequestId(leaveRequestId);
        if (usages.isEmpty()) return;

        LeaveRequestBalanceUsage lastUsage = usages.get(usages.size() - 1);
        UserLeaveBalance balance = lastUsage.getUserLeaveBalance();
        balance.setUsedDays(balance.getUsedDays() - 1);
        userLeaveBalanceRepository.save(balance);

        if (lastUsage.getUsedDays() == 1) {
            leaveRequestBalanceUsageRepository.delete(lastUsage);
        } else {
            lastUsage.setUsedDays(lastUsage.getUsedDays() - 1);
            leaveRequestBalanceUsageRepository.save(lastUsage);
        }
    }

    public void consumeOneDayToLeaveRequest(Integer leaveRequestId, Integer userId, LeaveType leaveType) {
        List<LeaveRequestBalanceUsage> usages = leaveRequestBalanceUsageRepository.findByLeaveRequest_LeaveRequestId(leaveRequestId);

        if (!usages.isEmpty()) {
            LeaveRequestBalanceUsage firstUsage = usages.get(0);
            UserLeaveBalance balance = firstUsage.getUserLeaveBalance();
            balance.setUsedDays(balance.getUsedDays() + 1);
            userLeaveBalanceRepository.save(balance);
            firstUsage.setUsedDays(firstUsage.getUsedDays() + 1);
            leaveRequestBalanceUsageRepository.save(firstUsage);
        } else {
            updateUsedDays(userId, leaveType, 1, leaveRequestId);
        }
    }

    public void restoreUsedDays(Integer leaveRequestId)
    {
        List<LeaveRequestBalanceUsage> usages = leaveRequestBalanceUsageRepository.findByLeaveRequest_LeaveRequestId(leaveRequestId);

        for (LeaveRequestBalanceUsage usage : usages) {
            UserLeaveBalance balance = usage.getUserLeaveBalance();
            balance.setUsedDays(balance.getUsedDays() - usage.getUsedDays());
            userLeaveBalanceRepository.save(balance);
        }

        leaveRequestBalanceUsageRepository.deleteByLeaveRequest_LeaveRequestId(leaveRequestId);
    }

    public void restorePartialUsedDays(Integer leaveRequestId, Integer days) {
        if (days <= 0) return;
        List<LeaveRequestBalanceUsage> usages = leaveRequestBalanceUsageRepository.findByLeaveRequest_LeaveRequestId(leaveRequestId);
        int remaining = days;

        for (int i = usages.size() - 1; i >= 0 && remaining > 0; i--) {
            LeaveRequestBalanceUsage usage = usages.get(i);
            int restoreFromThis = Math.min(usage.getUsedDays(), remaining);
            UserLeaveBalance balance = usage.getUserLeaveBalance();
            balance.setUsedDays(balance.getUsedDays() - restoreFromThis);
            userLeaveBalanceRepository.save(balance);
            usage.setUsedDays(usage.getUsedDays() - restoreFromThis);
            if (usage.getUsedDays() == 0) {
                leaveRequestBalanceUsageRepository.delete(usage);
            } else {
                leaveRequestBalanceUsageRepository.save(usage);
            }
            remaining -= restoreFromThis;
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

    @Scheduled(cron = "0 0 0 1 1 *") // in fiecare an
    @Transactional
    public void ensureUserLeaveBalances()
    {
        int newYear = LocalDate.now().getYear();
        int prevYear = newYear - 1;

        List<User> activeUsers = userRepository.findByStatus(UserStatus.ACTIV);
        List<UserLeaveBalance> newBalances = new ArrayList<>();

        for (User user : activeUsers)
        {
            List<LeaveType> trackedLeaveTypes = leaveTypeRepository.findByCompanyAndRequiresTracking(user.getCompany(), true);

            for (LeaveType leaveType : trackedLeaveTypes)
            {
                // user leave balance curent pentru anul nou
                if (!userLeaveBalanceRepository.existsByUserAndLeaveTypeAndSourceYearAndType(user, leaveType, newYear, UserLeaveBalanceType.CURRENT))
                {
                    UserLeaveBalance current = new UserLeaveBalance();
                    current.setUser(user);
                    current.setLeaveType(leaveType);
                    current.setSourceYear(newYear);
                    current.setType(UserLeaveBalanceType.CURRENT);
                    current.setGrantedDays(leaveType.getDefaultDays());
                    current.setUsedDays(0);
                    current.setValidFrom(LocalDate.of(newYear, Month.JANUARY, 1));
                    current.setValidUntil(LocalDate.of(newYear, Month.DECEMBER, 31));
                    newBalances.add(current);
                }

                // carryover din anul precedent
                if (leaveType.getAllowsCarryover() != null && leaveType.getAllowsCarryover() && leaveType.getCarryoverExpirationMonths() != null && !userLeaveBalanceRepository.existsByUserAndLeaveTypeAndSourceYearAndType(user, leaveType, prevYear, UserLeaveBalanceType.CARRYOVER))
                {
                    UserLeaveBalance prevCurrent = userLeaveBalanceRepository.findByUserAndLeaveTypeAndSourceYearAndType(user, leaveType, prevYear, UserLeaveBalanceType.CURRENT).orElse(null);

                    if (prevCurrent != null)
                    {
                        int remainingDays = prevCurrent.getGrantedDays() - prevCurrent.getUsedDays();
                        if (remainingDays > 0)
                        {
                            UserLeaveBalance carryover = new UserLeaveBalance();
                            carryover.setUser(user);
                            carryover.setLeaveType(leaveType);
                            carryover.setSourceYear(prevYear);
                            carryover.setType(UserLeaveBalanceType.CARRYOVER);
                            carryover.setGrantedDays(remainingDays);
                            carryover.setUsedDays(0);
                            carryover.setValidFrom(LocalDate.of(newYear, Month.JANUARY, 1));
                            LocalDate carryoverExpiry = LocalDate.of(newYear, Month.JANUARY, 1).plusMonths(leaveType.getCarryoverExpirationMonths()).minusDays(1);
                            carryover.setValidUntil(carryoverExpiry);
                            newBalances.add(carryover);
                        }
                    }
                }
            }
        }

        userLeaveBalanceRepository.saveAll(newBalances);
    }

}
