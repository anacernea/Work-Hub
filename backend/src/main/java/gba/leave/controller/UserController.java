package gba.leave.controller;

import gba.leave.config.JwtUtil;
import gba.leave.constants.UserStatus;
import gba.leave.constants.WorkLogStatus;
import gba.leave.dto.LoginResponse;
import gba.leave.entity.User;
import gba.leave.entity.UserLeaveBalance;
import gba.leave.entity.WorkLog;
import gba.leave.service.PasswordResetService;
import gba.leave.service.UserLeaveBalanceService;
import gba.leave.service.UserService;
import gba.leave.service.WorkLogService;
import io.swagger.v3.oas.annotations.Operation;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.time.YearMonth;
import java.util.Arrays;
import java.util.Collections;
import java.util.List;
import java.util.stream.Collectors;

@RestController
@RequestMapping(value="/api/v1")
public class UserController
{
    @Autowired
    UserService userService;

    @Autowired
    private PasswordResetService passwordResetService;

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


    @PostMapping("/requestPasswordReset/{email}")
    @ResponseStatus(HttpStatus.OK)
    public void requestPasswordReset(@PathVariable("email") String email) {
        passwordResetService.requestReset(email);
    }

    @PostMapping("/resetPassword/{token}/{newPassword}")
    @ResponseStatus(HttpStatus.OK)
    public void resetPassword(@PathVariable("token") String token, @PathVariable("newPassword") String newPassword) {
        passwordResetService.resetPassword(token, newPassword);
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

    //users
    @PreAuthorize("hasRole('ADMIN')")
    @PostMapping("/addUser")
    @ResponseStatus(HttpStatus.CREATED)
    public User addUser(@RequestBody User user)
    {
        User savedUser = userService.addUser(user);
        userLeaveBalanceService.addUserLeaveBalancesForUser(savedUser);
        workLogService.addWorkLogsForNext12MonthsForUser(savedUser);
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
