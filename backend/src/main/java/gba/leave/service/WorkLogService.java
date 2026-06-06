package gba.leave.service;

import gba.leave.constants.WorkLogStatus;
import gba.leave.entity.LeaveRequest;
import gba.leave.entity.User;
import gba.leave.entity.WorkLog;
import gba.leave.provider.WorkLogProvider;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Component;

import java.time.LocalDate;
import java.time.YearMonth;
import java.util.List;

@Component
public class WorkLogService {

    @Autowired
    private WorkLogProvider  workLogProvider;

    public List<WorkLog> getWorkLogs(){return workLogProvider.getWorkLogs();}
    public List<WorkLog> getWorkLogsByMonth(YearMonth month)
    {
        return workLogProvider.getWorkLogsByMonth(month);
    }

    public void ensureWorkLogsForNext12Months(){ workLogProvider.ensureWorkLogsForNext12Months();}
    public List<WorkLog> addWorkLogsForMonth(YearMonth month)
    {
        return workLogProvider.addWorkLogsForMonth(month);
    }
    public List<WorkLog> updateWorkLogsForLeaveRequest(LeaveRequest leaveRequest, Boolean isAdded)
    {
        return workLogProvider.updateWorkLogsForLeaveRequest(leaveRequest, isAdded);
    }

    public void addWorkLogsForNext12MonthsForUser(User user)
    {
        workLogProvider.addWorkLogsForNext12MonthsForUser(user);
    }

    public WorkLogStatus getStatusByMonthAndUser(YearMonth month, Integer userId)
    {
        return workLogProvider.getStatusByMonthAndUser(month, userId);
    }
    public List<WorkLog> updateStatusForMonthForUser(YearMonth month, Integer userId, WorkLogStatus status)
    {
        return workLogProvider.updateStatusForMonthForUser(month, userId, status);
    }

    public Integer countWorkingDays(User user, LocalDate startDate, LocalDate endDate)
    {
        return workLogProvider.countWorkingDays(user, startDate, endDate);
    }

    public List<WorkLog> restoreWorkLogsForDateRange(LeaveRequest leaveRequest, LocalDate startDate, LocalDate endDate)
    {
        return workLogProvider.restoreWorkLogsForDateRange(leaveRequest, startDate, endDate);
    }
}
