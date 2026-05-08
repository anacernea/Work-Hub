package gba.leave.controller;

import gba.leave.config.JwtUtil;
import gba.leave.constants.UserStatus;
import gba.leave.constants.WorkLogStatus;
import gba.leave.dto.LoginResponse;
import gba.leave.entity.User;
import gba.leave.entity.UserDays;
import gba.leave.entity.UserLeaveBalance;
import gba.leave.entity.WorkLog;
import gba.leave.service.UserDaysService;
import gba.leave.service.UserLeaveBalanceService;
import gba.leave.service.UserService;
import gba.leave.service.WorkLogService;
import io.swagger.v3.oas.annotations.Operation;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.time.YearMonth;
import java.util.Arrays;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.stream.Collectors;

@RestController
@RequestMapping(value="/api/v1")
public class UserController
{
    @Autowired
    UserService userService;

    @Autowired
    UserDaysService userDaysService;

    @Autowired
    WorkLogService workLogService;

    @Autowired
    UserLeaveBalanceService userLeaveBalanceService;

    @Autowired
    JwtUtil jwtUtil;

    @PreAuthorize("hasRole('ADMIN')")
    @GetMapping("/getUsers")
    @ResponseStatus(HttpStatus.OK)
    @Operation(description = "getUsers")
    public List<User> getUsers()
    {
        return userService.getUsers();
    }

    @PreAuthorize("hasRole('ADMIN')")
    @GetMapping("/getActiveUsers")
    @ResponseStatus(HttpStatus.OK)
    @Operation(description = "getActiveUsers")
    public List<User> getActiveUsers()
    {
        return userService.getActiveUsers();
    }

    @PreAuthorize("hasRole('ADMIN')")
    @GetMapping("/getUsersByStatus/{status}")
    @ResponseStatus(HttpStatus.OK)
    @Operation(description = "getUsersByStatus")
    public List<User> getUsersByStatus(@PathVariable("status") UserStatus status) {
        return userService.getUsersByStatus(status);
    }

    //autentificare - public, no token needed
    @GetMapping("/getUserByEmailAndPassword/{email}/{password}")
    @ResponseStatus(HttpStatus.OK)
    @Operation(description = "getUserByEmailAndPassword")
    public LoginResponse getUserByEmailAndPassword(@PathVariable("email") String email, @PathVariable("password") String password)
    {
        User user = userService.getUserByEmailAndPassword(email, password);
        String token = jwtUtil.generateToken(user.getUserId(), user.getEmail(), user.getProfile());
        return new LoginResponse(user, token);
    }

    @PutMapping("/updatePassword/{email}/{temporaryPassword}/{newPassword}")
    @ResponseStatus(HttpStatus.OK)
    public void updatePassword(@PathVariable("email") String email, @PathVariable("temporaryPassword") String temporaryPassword, @PathVariable("newPassword") String newPassword)
    {
        userService.updatePassword(email, temporaryPassword, newPassword);
    }


    //user days
    @PreAuthorize("hasRole('ADMIN')")
    @GetMapping("/getUserDays")
    @ResponseStatus(HttpStatus.OK)
    @Operation(description = "getUserDays")
    public List<UserDays> getUserDays()
    {
        return userDaysService.getUserDays();
    }

    @GetMapping("/getUserDaysById/{userId}/{leaveTypeId}/{year}")
    @ResponseStatus(HttpStatus.OK)
    public UserDays getUserDaysById(@PathVariable("userId") Integer userId, @PathVariable("leaveTypeId") Integer leaveTypeId, @PathVariable("year") Integer year)
    {
        return userDaysService.getUserDaysById(userId, leaveTypeId,  year);
    }

    @PreAuthorize("hasRole('ADMIN')")
    @GetMapping("/getUserDaysByLeaveTypeIdAndYear/{leaveTypeId}/{year}")
    @ResponseStatus(HttpStatus.OK)
    public List<UserDays> getUserDaysByLeaveTypeIdAndYear(@PathVariable("leaveTypeId") Integer leaveTypeId, @PathVariable("year") Integer year)
    {
        return userDaysService.getUserDaysByLeaveTypeIdAndYear(leaveTypeId, year);
    }

    @GetMapping("/getYears")
    @ResponseStatus(HttpStatus.OK)
    @Operation(description = "getYears")
    public Set<Integer> getYears()
    {
        return userDaysService.getYears();
    }

    //work log
    @GetMapping("/getWorkLogs")
    @ResponseStatus(HttpStatus.OK)
    public List<WorkLog> getWorkLogs(){return workLogService.getWorkLogs();}

    @GetMapping("/getWorkLogsByMonth/{month}")
    @ResponseStatus(HttpStatus.OK)
    public List<WorkLog> getWorkLogsByMonth(@PathVariable("month") YearMonth month){return workLogService.getWorkLogsByMonth(month);}

    @GetMapping("/getStatusByMonthAndUser/{month}/{userId}")
    @ResponseStatus(HttpStatus.OK)
    public WorkLogStatus getStatusByMonthAndUser(@PathVariable("month") YearMonth month,@PathVariable("userId") Integer userId)
    {
        return workLogService.getStatusByMonthAndUser(month, userId);
    }

    @PutMapping("/updateStatusForMonthForUser/{month}/{userId}/{status}")
    @ResponseStatus(HttpStatus.OK)
    public List<WorkLog> updateStatusForMonthForUser(@PathVariable("month") YearMonth month,@PathVariable("userId") Integer userId, @PathVariable("status") WorkLogStatus status)
    {
        return workLogService.updateStatusForMonthForUser(month, userId, status);
    }
    //pt test
    @PostMapping("/addWorkLogsForMonth/{month}")
    public List<WorkLog> addWorkLogsForMonth(@PathVariable("month") YearMonth month){return workLogService.addWorkLogsForMonth(month);}

    //pt test
    @PostMapping("/addUserDaysForYear/{year}")
    public List<UserDays> addUserDaysForYear(@PathVariable("year") Integer year)
    {
        return userDaysService.addUserDaysForYear(year);
    }

    //pt test
    @PostMapping("/updatePastDaysForYear/{year}")
    public List<UserDays> updatePastDaysForYear(@PathVariable("year") Integer year)
    {
        return userDaysService.updatePastDaysForYear(year);
    }

    //users
    @PreAuthorize("hasRole('ADMIN')")
    @PostMapping("/addUser")
    @ResponseStatus(HttpStatus.CREATED)
    public User addUser(@RequestBody User user)
    {
        User savedUser = userService.addUser(user);
        //userDaysService.addUserDaysForYearForUser(LocalDate.now().getYear(), savedUser);
        userLeaveBalanceService.addUserLeaveBalancesForUser(savedUser);
        workLogService.addWorkLogsForNext6MonthsForUser(savedUser);
        return savedUser;
    }

    @PreAuthorize("hasRole('ADMIN')")
    @PutMapping("/updateUser/{userId}")
    public User updateUser(@PathVariable("userId") Integer userId, @RequestBody User user)
    {
        return userService.updateUser(userId, user);
    }

    @PreAuthorize("hasRole('ADMIN')")
    @DeleteMapping("/deleteUser/{userId}")
    @ResponseStatus(HttpStatus.OK)
    public void deleteUser(@PathVariable("userId") Integer userId)
    {
        userService.deleteUser(userId);
    }

    @PreAuthorize("hasRole('ADMIN')")
    @PutMapping("/updateCurrentDays/{userId}/{leaveTypeId}/{year}/{days}")
    @ResponseStatus(HttpStatus.OK)
    public UserDays updateCurrentDays(@PathVariable("userId") Integer userId, @PathVariable("leaveTypeId") Integer leaveTypeId, @PathVariable("year") Integer year, @PathVariable("days") Integer days)
    {
        return userDaysService.updateCurrentDays(userId, leaveTypeId, year, days);
    }

    @PreAuthorize("hasRole('ADMIN')")
    @GetMapping("/getUserStatusOptions")  //din enum
    public List<String> getUserStatusOptions() {
        return Arrays.stream(UserStatus.values())
                .map(Enum::name)
                .collect(Collectors.toList());
    }

    @PreAuthorize("hasAnyRole('MANAGER', 'ADMIN_MANAGER')")
    @GetMapping("/getUsersByTeam")
    @ResponseStatus(HttpStatus.OK)
    public List<User> getUsersByTeam()
    {
        return userService.getUserByTeam();
    }

}
