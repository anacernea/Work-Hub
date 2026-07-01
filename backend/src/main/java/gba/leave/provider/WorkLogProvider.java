package gba.leave.provider;

import java.time.DayOfWeek;
import java.time.LocalDate;
import java.time.YearMonth;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.stream.Collectors;

import javax.transaction.Transactional;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.scheduling.annotation.EnableScheduling;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Component;

import gba.leave.constants.UserEmploymentType;
import gba.leave.constants.UserStatus;
import gba.leave.constants.WorkLogStatus;
import gba.leave.entity.Company;
import gba.leave.entity.CompanySettings;
import gba.leave.entity.FreeDay;
import gba.leave.entity.LeaveRequest;
import gba.leave.entity.User;
import gba.leave.entity.WorkLog;
import gba.leave.entity.WorkLogId;
import gba.leave.exceptions.BusinessException;
import gba.leave.repository.CompanySettingsRepository;
import gba.leave.repository.FreeDayRepository;
import gba.leave.repository.LeaveRequestRepository;
import gba.leave.repository.UserRepository;
import gba.leave.repository.WorkLogRepository;

import java.util.HashMap;


@Component
@EnableScheduling
public class WorkLogProvider {

    @Autowired
    private WorkLogRepository workLogRepository;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private FreeDayRepository freeDayRepository;

    @Autowired
    private LeaveRequestRepository leaveRequestRepository;

    @Autowired
    private UserLeaveBalanceProvider userLeaveBalanceProvider;

    @Autowired
    private CompanySettingsRepository companySettingsRepository;

    @Value("${default-full-time-hours}")
    private Integer defaultFullTimeHours;

    @Value("${default-part-time-hours}")
    private Integer defaultPartTimeHours;


    private int getWorkedHours(User user) {
        CompanySettings settings = companySettingsRepository.findById(user.getCompany().getCompanyId()).orElse(null);
        int fullTimeHours= (settings != null && settings.getFullTimeHours() != null) ? settings.getFullTimeHours() : defaultFullTimeHours;
        int partTimeHours = (settings != null && settings.getPartTimeHours() != null) ? settings.getPartTimeHours() : defaultPartTimeHours;
        return user.getEmploymentType() == UserEmploymentType.FULL_TIME ? fullTimeHours : partTimeHours;
    }

    public List<WorkLog> getWorkLogs() {return workLogRepository.findAll();}

    public List<WorkLog> getWorkLogsByMonth(YearMonth month)
    {
        Integer currentUserId = (Integer) SecurityContextHolder.getContext().getAuthentication().getDetails();
        User currentUser = userRepository.findById(currentUserId).orElseThrow(() -> new BusinessException("Userul nu exista", "USER_NOT_FOUND"));
        LocalDate start = month.atDay(1);
        LocalDate end   = month.atEndOfMonth();
        return workLogRepository.findByUser_CompanyAndDateBetween(currentUser.getCompany(), start, end);
    }

    @Scheduled(cron = "0 0 0 * * *") //apelat in fiecare zi ca sa fie constant 12 luni + verificare daca pica serverul
    //@Scheduled(cron = "0 */10 * * * *") //la 10 min
    public void ensureWorkLogsForNext12Months() {
        YearMonth start = YearMonth.now();
        YearMonth end = YearMonth.from(LocalDate.now().plusMonths(12));

        for (YearMonth ym = start; !ym.isAfter(end); ym = ym.plusMonths(1)) {
            addWorkLogsForMonth(ym);
        }
    }

    public List<WorkLog> addWorkLogsForMonth(YearMonth month) {

        LocalDate start = month.atDay(1);
        LocalDate end   = month.atEndOfMonth();

        List<User> users = userRepository.findAll();
        List<WorkLog> newWorkLogs = new ArrayList<>();
        List<FreeDay> freeDaysInMonth = freeDayRepository.findByDateBetween(start, end);

        Set<LocalDate> freeDayDates = freeDaysInMonth.stream()
                .map(FreeDay::getDate)
                .collect(Collectors.toSet());

        for (User user : users)
        {
            if (user.isActive())
            {
                LocalDate date = start;

                while (!date.isAfter(end))
                {
                    WorkLogId workLogId = new WorkLogId(user.getUserId(), date);
                    if(!workLogRepository.existsById(workLogId))
                    {
                        WorkLog workLog = new WorkLog();
                        workLog.setUser(user);
                        workLog.setDate(date);

                        boolean isFreeDay = freeDayDates.contains(date);
                        boolean isWeekend = (date.getDayOfWeek() == DayOfWeek.SATURDAY) || (date.getDayOfWeek() == DayOfWeek.SUNDAY);
                        int hours = getWorkedHours(user);

                        if(isFreeDay || isWeekend)
                        {
                            workLog.setWorkedHours(0);
                            workLog.setLeaveHours(0);
                        }
                        else
                        {
                            workLog.setWorkedHours(hours);
                            workLog.setLeaveHours(0);
                        }
                        workLog.setStatus(WorkLogStatus.NEVALIDAT);


                        newWorkLogs.add(workLog);
                    }

                    date = date.plusDays(1);
                }
            }
        }

        return workLogRepository.saveAll(newWorkLogs);
    }

    @Transactional   //transactional - daca ceva da eroare, nu se salveaza nimic in db (ca un fel de rollback)
    public List<WorkLog> updateWorkLogsForLeaveRequest(LeaveRequest leaveRequest, boolean isAdded) {

        Integer userId = leaveRequest.getUser().getUserId();
        User user = userRepository.findById(userId).orElseThrow(() -> new BusinessException("Data not found", "DATA_NOT_FOUND"));

        LocalDate startDate = leaveRequest.getStartDate();
        LocalDate endDate = leaveRequest.getEndDate();

        List<WorkLog> logs = workLogRepository.findByUser_UserIdAndDateBetween(userId, startDate, endDate);

        long expectedDays = java.time.temporal.ChronoUnit.DAYS.between(startDate, endDate) + 1;
        if (logs.size() != expectedDays) {
            Set<LocalDate> existingDates = logs.stream()
                    .map(WorkLog::getDate)
                    .collect(Collectors.toSet());

            List<LocalDate> missing = new ArrayList<>();
            for (LocalDate d = startDate; !d.isAfter(endDate); d = d.plusDays(1)) {
                if (!existingDates.contains(d)) missing.add(d);
            }

            throw new BusinessException("WorkLog missing for dates: " + missing, "DATA_NOT_FOUND");
        }

        int hours = getWorkedHours(user);

        Set<LocalDate> freeDayDates = freeDayRepository.findByCompanyAndDateBetween(user.getCompany(), startDate, endDate)
                .stream()
                .map(FreeDay::getDate)
                .collect(Collectors.toSet());

        for (WorkLog workLog : logs) {
            LocalDate workDate = workLog.getDate();
            boolean isWeekend = (workDate.getDayOfWeek() == DayOfWeek.SATURDAY) || (workDate.getDayOfWeek() == DayOfWeek.SUNDAY);
            boolean isFreeDay = freeDayDates.contains(workDate);

            if (isAdded) {
                if (isWeekend || isFreeDay) continue;
                workLog.setLeaveType(leaveRequest.getLeaveType());
                workLog.setWorkedHours(0);
                workLog.setLeaveHours(hours);
            } else {
                workLog.setLeaveType(null);
                if (isWeekend || isFreeDay) {
                    workLog.setWorkedHours(0);
                    workLog.setLeaveHours(0);
                } else {
                    workLog.setWorkedHours(hours);
                    workLog.setLeaveHours(0);
                }
            }
        }

        return workLogRepository.saveAll(logs);
    }

    public void addWorkLogsForNext12MonthsForUser(User user) {
        YearMonth start = YearMonth.now();
        YearMonth end = YearMonth.from(LocalDate.now().plusMonths(12));

        for (YearMonth ym = start; !ym.isAfter(end); ym = ym.plusMonths(1)) {
            addWorkLogsForMonthForUser(ym, user);
        }
    }
    public List<WorkLog> addWorkLogsForMonthForUser(YearMonth month, User user) {
        LocalDate start = month.atDay(1);
        LocalDate end   = month.atEndOfMonth();
        List<WorkLog> newWorkLogs = new ArrayList<>();
        List<FreeDay> freeDaysInMonth = freeDayRepository.findByDateBetween(start, end);

        Set<LocalDate> freeDayDates = freeDaysInMonth.stream()
                .map(FreeDay::getDate)
                .collect(Collectors.toSet());

        if (user.isActive())
        {
            LocalDate date = start;

            while (!date.isAfter(end))
            {
                WorkLogId workLogId = new WorkLogId(user.getUserId(), date);
                if(!workLogRepository.existsById(workLogId))
                {
                    WorkLog workLog = new WorkLog();
                    workLog.setUser(user);
                    workLog.setDate(date);

                    boolean isFreeDay = freeDayDates.contains(date);
                    boolean isWeekend = (date.getDayOfWeek() == DayOfWeek.SATURDAY) || (date.getDayOfWeek() == DayOfWeek.SUNDAY);
                    int hours = getWorkedHours(user);

                    if(isFreeDay || isWeekend)
                    {
                        workLog.setWorkedHours(0);
                        workLog.setLeaveHours(0);
                    }
                    else
                    {
                        workLog.setWorkedHours(hours);
                        workLog.setLeaveHours(0);
                    }
                    workLog.setStatus(WorkLogStatus.NEVALIDAT);

                    newWorkLogs.add(workLog);
                }

                date = date.plusDays(1);
            }
        }

        return workLogRepository.saveAll(newWorkLogs);
    }

    @Transactional
    public List<WorkLog> updateWorkLogsForFreeDay(LocalDate date, Company company, boolean isFreeDay) {
        List<WorkLog> logs = workLogRepository.findByUser_CompanyAndDateBetween(company, date, date);
        boolean isWeekend = (date.getDayOfWeek() == DayOfWeek.SATURDAY) || (date.getDayOfWeek() == DayOfWeek.SUNDAY);

        Map<Integer, LeaveRequest> leaveByUserId = leaveRequestRepository
                .findApprovedByCompanyAndDate(company, date)
                .stream()
                .collect(Collectors.toMap(lr -> lr.getUser().getUserId(), lr -> lr));

        for (WorkLog workLog : logs) {
            Integer userId = workLog.getUser().getUserId();
            LeaveRequest leaveRequest = leaveByUserId.get(userId);

            if (isFreeDay) 
            {
                if (leaveRequest != null && workLog.getLeaveHours() != null && workLog.getLeaveHours() > 0) 
                {
                    if (Boolean.TRUE.equals(leaveRequest.getLeaveType().getRequiresTracking())) 
                    {
                        userLeaveBalanceProvider.restoreOneDayFromLeaveRequest(leaveRequest.getLeaveRequestId());
                    }
                    workLog.setWorkedHours(0);
                    workLog.setLeaveHours(0);
                    workLog.setLeaveType(null);
                } 
                else
                {
                    workLog.setWorkedHours(0);
                }
            } 
            else 
            {
                if (leaveRequest != null && workLog.getLeaveHours() != null && workLog.getLeaveHours() > 0) 
                {
                } 
                else if (leaveRequest != null && (workLog.getLeaveHours() == null || workLog.getLeaveHours() == 0)) 
                {
                    int hours = getWorkedHours(workLog.getUser());
                    workLog.setWorkedHours(0);
                    workLog.setLeaveHours(hours);
                    workLog.setLeaveType(leaveRequest.getLeaveType());
                    if (Boolean.TRUE.equals(leaveRequest.getLeaveType().getRequiresTracking())) 
                    {
                        userLeaveBalanceProvider.consumeOneDayToLeaveRequest(leaveRequest.getLeaveRequestId(), userId, leaveRequest.getLeaveType());
                    }
                } 
                else if (!isWeekend) 
                {
                    User user = workLog.getUser();
                    int hours = getWorkedHours(user);
                    workLog.setWorkedHours(hours);
                }
            }
        }

        return workLogRepository.saveAll(logs);
    }

    public Integer countWorkingDays(User user, LocalDate startDate, LocalDate endDate) {

        Set<LocalDate> freeDayDates = freeDayRepository.findByCompanyAndDateBetween(user.getCompany(), startDate, endDate)
                .stream()
                .map(FreeDay::getDate)
                .collect(Collectors.toSet());
        int count = 0;
        for (LocalDate d = startDate; !d.isAfter(endDate); d = d.plusDays(1)) {
            boolean isWeekend = (d.getDayOfWeek() == DayOfWeek.SATURDAY) || (d.getDayOfWeek() == DayOfWeek.SUNDAY);
            if (!isWeekend && !freeDayDates.contains(d)) count++;
        }
        return count;
    }

    @Transactional
    public List<WorkLog> restoreWorkLogsForDateRange(LeaveRequest leaveRequest, LocalDate startDate, LocalDate endDate) {
        Integer userId = leaveRequest.getUser().getUserId();
        User user = userRepository.findById(userId).orElseThrow(() -> new BusinessException("Data not found", "DATA_NOT_FOUND"));

        List<WorkLog> logs = workLogRepository.findByUser_UserIdAndDateBetween(userId, startDate, endDate);
        int hours = getWorkedHours(user);

        Set<LocalDate> freeDayDates = freeDayRepository.findByCompanyAndDateBetween(user.getCompany(), startDate, endDate)
                .stream()
                .map(FreeDay::getDate)
                .collect(Collectors.toSet());

        for (WorkLog workLog : logs) {
            LocalDate workDate = workLog.getDate();
            boolean isWeekend = (workDate.getDayOfWeek() == DayOfWeek.SATURDAY) || (workDate.getDayOfWeek() == DayOfWeek.SUNDAY);
            boolean isFreeDay = freeDayDates.contains(workDate);

            workLog.setLeaveType(null);
            if (isWeekend || isFreeDay) {
                workLog.setWorkedHours(0);
                workLog.setLeaveHours(0);
            } else {
                workLog.setWorkedHours(hours);
                workLog.setLeaveHours(0);
            }
        }
        return workLogRepository.saveAll(logs);
    }

    @Transactional
    public void updateWorkLogsFromTodayForCompany(Integer companyId, UserEmploymentType employmentType, Integer newHours) {
        LocalDate today = LocalDate.now();
        LocalDate future = today.plusMonths(7);

        List<WorkLog> logs = workLogRepository.findByUser_Company_CompanyIdAndUser_EmploymentTypeAndUser_StatusAndDateBetween(companyId, employmentType, UserStatus.ACTIV, today, future);

        for (WorkLog workLog : logs) {
            LocalDate date = workLog.getDate();
            boolean isWeekend = (date.getDayOfWeek() == DayOfWeek.SATURDAY) || (date.getDayOfWeek() == DayOfWeek.SUNDAY);
            if (isWeekend) continue;

            if (workLog.getWorkedHours() != null && workLog.getWorkedHours() > 0) {
                workLog.setWorkedHours(newHours);
            } else if (workLog.getLeaveHours() != null && workLog.getLeaveHours() > 0) {
                workLog.setLeaveHours(newHours);
            }
        }

        workLogRepository.saveAll(logs);
    }

    @Transactional
    public void updateWorkLogsFromTodayForUser(User user) {
        LocalDate today = LocalDate.now();
        LocalDate future = today.plusMonths(7);

        int newHours = getWorkedHours(user);

        List<WorkLog> logs = workLogRepository.findByUser_UserIdAndDateBetween(user.getUserId(), today, future);

        for (WorkLog workLog : logs) {
            LocalDate date = workLog.getDate();
            boolean isWeekend = (date.getDayOfWeek() == DayOfWeek.SATURDAY) || (date.getDayOfWeek() == DayOfWeek.SUNDAY);
            if (isWeekend) continue;

            if (workLog.getWorkedHours() != null && workLog.getWorkedHours() > 0) {
                workLog.setWorkedHours(newHours);
            } else if (workLog.getLeaveHours() != null && workLog.getLeaveHours() > 0) {
                workLog.setLeaveHours(newHours);
            }
        }

        workLogRepository.saveAll(logs);
    }

    public WorkLogStatus getStatusByMonthAndUser(YearMonth month, Integer userId)
    {
        userRepository.findById(userId).orElseThrow(() -> new BusinessException("User not found.", "DATA_NOT_FOUND"));

        LocalDate startDate = month.atDay(1);
        LocalDate endDate = month.atEndOfMonth();

        List<WorkLogStatus> statuses = workLogRepository.findDistinctStatusesForUserAndMonth(userId, startDate, endDate);

        if (statuses.size() != 1) {
            throw new BusinessException("Mixed statuses or worklogs not found.", "DATA_INTEGRITY");
        }
        return statuses.get(0);
    }

    private boolean canUpdateStatus(YearMonth month) {
        YearMonth nowMonth = YearMonth.now();
        return month.isBefore(nowMonth);
    }

    @Transactional
    public List<WorkLog> updateStatusForMonthForUser(YearMonth month, Integer userId, WorkLogStatus status)
    {
        if (canUpdateStatus(month))
        {
            LocalDate startDate = month.atDay(1);
            LocalDate endDate   = month.atEndOfMonth();

            List<WorkLog> logs = workLogRepository.findByUser_UserIdAndDateBetween(userId, startDate, endDate);
            long expectedDays = java.time.temporal.ChronoUnit.DAYS.between(startDate, endDate) + 1;
            if (logs.size() != expectedDays) {
                Set<LocalDate> existingDates = logs.stream()
                        .map(WorkLog::getDate)
                        .collect(Collectors.toSet());

                List<LocalDate> missing = new ArrayList<>();
                for (LocalDate d = startDate; !d.isAfter(endDate); d = d.plusDays(1)) {
                    if (!existingDates.contains(d)) missing.add(d);
                }

                throw new BusinessException("WorkLog missing for dates: " + missing, "DATA_NOT_FOUND");
            }
            for (WorkLog workLog : logs) {
                workLog.setStatus(status);
            }
            return workLogRepository.saveAll(logs);
        }
        else
            throw new BusinessException("Month can be validated only in the following month.", "VALIDATION_WINDOW_CLOSED");
    }
}
