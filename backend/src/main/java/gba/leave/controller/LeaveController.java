package gba.leave.controller;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import gba.leave.constants.LeaveRequestStatus;
import gba.leave.exceptions.BusinessException;
import gba.leave.dto.AdminUpdateLeaveRequestDto;
import gba.leave.dto.ReviewLeaveRequestDto;
import gba.leave.entity.FreeDay;
import gba.leave.entity.LeaveRequest;
import gba.leave.entity.LeaveType;
import gba.leave.entity.User;
import gba.leave.entity.UserLeaveBalance;
import gba.leave.entity.WorkLog;
import gba.leave.service.EmailService;
import gba.leave.service.FreeDayService;
import gba.leave.service.LeaveRequestService;
import gba.leave.service.LeaveTypeService;
import gba.leave.service.UserLeaveBalanceService;
import gba.leave.service.UserService;
import gba.leave.service.WorkLogService;

@RestController
@RequestMapping(value="/api/v1")
public class LeaveController {

    @Autowired
    private FreeDayService freeDayService;

    @Autowired
    private LeaveRequestService leaveRequestService;

    @Autowired
    private LeaveTypeService leaveTypeService;

    @Autowired
    private UserLeaveBalanceService userLeaveBalanceService;

    @Autowired
    private UserService userService;

    @Autowired
    private WorkLogService workLogService;

    @Autowired
    private EmailService emailService;

    @Value("${app.frontend.url}")
    private String url;

    //free days
    @GetMapping("/getFreeDays")
    @ResponseStatus(HttpStatus.OK)
    public List<FreeDay> getFreeDays()
    {
        return freeDayService.getFreeDays();
    }

    @PreAuthorize("hasRole('ADMIN')")
    @PostMapping("/addFreeDay")
    @ResponseStatus(HttpStatus.CREATED)
    public FreeDay addFreeDay(@RequestBody FreeDay freeDay) {
        return freeDayService.addFreeDay(freeDay);
    }

    @PreAuthorize("hasRole('ADMIN')")
    @PutMapping("/updateFreeDay/{freeDayId}")
    @ResponseStatus(HttpStatus.OK)
    public FreeDay updateFreeDay(@PathVariable("freeDayId") Integer freeDayId, @RequestBody FreeDay freeDay)
    {
        return freeDayService.updateFreeDay(freeDayId, freeDay);
    }

    @PreAuthorize("hasRole('ADMIN')")
    @DeleteMapping("/deleteFreeDay/{freeDayId}")
    @ResponseStatus(HttpStatus.OK)
    public void deleteFreeDay(@PathVariable("freeDayId") Integer freeDayId)
    {
        freeDayService.deleteFreeDay(freeDayId);
    }

    //leave types
    @GetMapping("/getLeaveTypes")
    @ResponseStatus(HttpStatus.OK)
    public List<LeaveType> getLeaveTypes()
    {
        return leaveTypeService.getLeaveTypes();
    }

    @GetMapping("/getActiveLeaveTypes")
    @ResponseStatus(HttpStatus.OK)
    public List<LeaveType> getActiveLeaveTypes(){return leaveTypeService.getActiveLeaveTypes();}

    @GetMapping("/getLeaveTypesByRequiresTrackingTrue")
    @ResponseStatus(HttpStatus.OK)
    public List<LeaveType> getLeaveTypesByRequiresTrackingTrue()
    {
        return leaveTypeService.getLeaveTypesByRequiresTrackingTrue();
    }

    @PreAuthorize("hasRole('ADMIN')")
    @PostMapping("/addLeaveType")
    @ResponseStatus(HttpStatus.CREATED)
    public LeaveType addLeaveType(@RequestBody LeaveType leaveType) {
        LeaveType savedLeaveType = leaveTypeService.addLeaveType(leaveType);
        if(savedLeaveType.getRequiresTracking())
            userLeaveBalanceService.addUserLeaveBalancesForLeaveType(savedLeaveType);
        return savedLeaveType;
    }

    @PreAuthorize("hasRole('ADMIN')")
    @PutMapping("/updateLeaveType/{leaveTypeId}")
    @ResponseStatus(HttpStatus.OK)
    public LeaveType updateLeaveType(@PathVariable("leaveTypeId") Integer leaveTypeId, @RequestBody LeaveType leaveType)
    {
        LeaveType updatedLeaveType = leaveTypeService.updateLeaveType(leaveTypeId, leaveType);
        if(updatedLeaveType.getRequiresTracking())
            userLeaveBalanceService.addUserLeaveBalancesForLeaveType(updatedLeaveType);
        return updatedLeaveType;
    }

    // leave balance
    @PreAuthorize("hasAnyRole('ADMIN', 'MANAGER', 'ADMIN_MANAGER')")
    @GetMapping("/getUserLeaveBalances")
    @ResponseStatus(HttpStatus.OK)
    public List<UserLeaveBalance> getUserLeaveBalances(){return userLeaveBalanceService.getUserLeaveBalances();}

    @GetMapping("/getUserLeaveBalancesByUserId/{userId}")
    @ResponseStatus(HttpStatus.OK)
    public List<UserLeaveBalance> getUserLeaveBalancesByUserId(@PathVariable("userId") Integer userId)
    {
        return userLeaveBalanceService.getUserLeaveBalancesByUserId(userId);
    }

    @PreAuthorize("hasAnyRole('ADMIN', 'MANAGER', 'ADMIN_MANAGER')")
    @PutMapping("/updateUserLeaveBalance/{userLeaveBalanceId}")
    @ResponseStatus(HttpStatus.OK)
    public UserLeaveBalance updateUserLeaveBalance(@PathVariable("userLeaveBalanceId") Integer userLeaveBalanceId, @RequestBody UserLeaveBalance userLeaveBalance)
    {
        return userLeaveBalanceService.updateUserLeaveBalance(userLeaveBalanceId, userLeaveBalance.getGrantedDays(), userLeaveBalance.getValidUntil());
    }

    //leave requests
    @GetMapping("/getLeaveRequestsByUserId/{userId}")
    @ResponseStatus(HttpStatus.OK)
    public List<LeaveRequest> getLeaveRequestsByUserId(@PathVariable("userId") Integer userId)
    {
        return leaveRequestService.getLeaveRequestsByUserId(userId);
    }

    @GetMapping("/getLeaveRequestsByApproverId/{approverId}")
    @ResponseStatus(HttpStatus.OK)
    public List<LeaveRequest> getLeaveRequestsByApproverId(@PathVariable("approverId") Integer approverId)
    {
        return leaveRequestService.getLeaveRequestsByApproverId(approverId);
    }

    @PreAuthorize("hasRole('ADMIN')")
    @GetMapping("/getLeaveRequestsByCompanyId/{companyId}")
    @ResponseStatus(HttpStatus.OK)
    public List<LeaveRequest> getLeaveRequestsByCompanyId(@PathVariable("companyId") Integer companyId)
    {
        return leaveRequestService.getLeaveRequestsByCompanyId(companyId);
    }

    @PostMapping("/addLeaveRequest")
    @ResponseStatus(HttpStatus.CREATED)
    public LeaveRequest addLeaveRequest(@RequestBody LeaveRequest leaveRequest)
    {
        User user = userService.getUserById(leaveRequest.getUser().getUserId());
        LeaveType leaveType = leaveTypeService.getLeaveTypeById(leaveRequest.getLeaveType().getLeaveTypeId());

        leaveRequest.setCreatedAt(LocalDateTime.now());

        if (user.getApprover() == null) {
            leaveRequest.setStatus(LeaveRequestStatus.APPROVED);
            leaveRequest.setApprovedAt(LocalDateTime.now());
        }
        else {
            leaveRequest.setStatus(LeaveRequestStatus.PENDING);
        }

        LeaveRequest saved = leaveRequestService.addLeaveRequest(leaveRequest);

        if (saved.getStatus() == LeaveRequestStatus.APPROVED) {
            //update work log
            workLogService.updateWorkLogsForLeaveRequest(saved, true);
            if (leaveType.getRequiresTracking()) {
                userLeaveBalanceService.updateUsedDays(user.getUserId(), leaveType, saved.getRequestedDays(), saved.getLeaveRequestId());
            }
        }

        if (saved.getStatus() == LeaveRequestStatus.PENDING) {
            User approver = user.getApprover();
            emailService.sendNewLeaveRequestEmail(approver.getEmail(), approver.getFirstName(), user.getFirstName(), user.getLastName(), leaveType.getName(), saved.getStartDate(), saved.getEndDate(), url + "/login");
        }

        return saved;
    }

    @DeleteMapping("/deleteLeaveRequest/{id}")
    @ResponseStatus(HttpStatus.OK)
    public void deleteLeaveRequest(@PathVariable("id") Integer leaveRequestId)
    {
        LeaveRequest leaveRequest = leaveRequestService.getLeaveRequestById(leaveRequestId);
        LeaveType leaveType = leaveTypeService.getLeaveTypeById(leaveRequest.getLeaveType().getLeaveTypeId());

        if (leaveRequest.getStatus() == LeaveRequestStatus.PENDING) {
            leaveRequestService.deleteLeaveRequest(leaveRequestId);
            return;
        }

        if (leaveRequest.getStatus() == LeaveRequestStatus.APPROVED
                && leaveRequest.getEndDate().isBefore(LocalDate.now())) {
            throw new BusinessException("Nu poți anula un concediu aprobat care s-a încheiat.", "CANNOT_CANCEL_PAST_LEAVE");
        }

        //update work log
        List<WorkLog> workLogs = workLogService.updateWorkLogsForLeaveRequest(leaveRequest, false);

        if (leaveRequest.getStatus() == LeaveRequestStatus.APPROVED && leaveType.getRequiresTracking()) {
            userLeaveBalanceService.restoreUsedDays(leaveRequestId);
        }

        boolean wasApproved = leaveRequest.getStatus() == LeaveRequestStatus.APPROVED;

        leaveRequestService.cancelLeaveRequest(leaveRequestId);

        if (wasApproved) {
            User user = userService.getUserById(leaveRequest.getUser().getUserId());
            User approver = user.getApprover();
            if (approver != null) {
                emailService.sendLeaveRequestCancelledEmail(approver.getEmail(), approver.getFirstName(), user.getFirstName(), user.getLastName(), leaveType.getName(), leaveRequest.getStartDate(), leaveRequest.getEndDate(), url + "/login");
            }
        }
    }

    @PreAuthorize("hasRole('ADMIN')")
    @PutMapping("/adminUpdateLeaveRequest/{leaveRequestId}")
    @ResponseStatus(HttpStatus.OK)
    public LeaveRequest adminUpdateLeaveRequest(@PathVariable("leaveRequestId") Integer leaveRequestId, @RequestBody AdminUpdateLeaveRequestDto dto)
    {
        LeaveRequest leaveRequest = leaveRequestService.getLeaveRequestById(leaveRequestId);
        LeaveType leaveType = leaveTypeService.getLeaveTypeById(leaveRequest.getLeaveType().getLeaveTypeId());
        User user = userService.getUserById(leaveRequest.getUser().getUserId());

        boolean wasApproved = leaveRequest.getStatus() == LeaveRequestStatus.APPROVED;
        boolean willBeApproved = dto.getStatus() == LeaveRequestStatus.APPROVED;

        if (wasApproved) {
            workLogService.updateWorkLogsForLeaveRequest(leaveRequest, false);
            if (leaveType.getRequiresTracking()) {
                userLeaveBalanceService.restoreUsedDays(leaveRequestId);
            }
        }

        Integer newRequestedDays = workLogService.countWorkingDays(user, dto.getStartDate(), dto.getEndDate());

        LeaveRequest updated = leaveRequestService.adminUpdateLeaveRequest(leaveRequestId, dto.getStatus(), dto.getComment(), dto.getStartDate(), dto.getEndDate(), newRequestedDays);

        if (willBeApproved) {
            workLogService.updateWorkLogsForLeaveRequest(updated, true);
            if (leaveType.getRequiresTracking()) {
                userLeaveBalanceService.updateUsedDays(user.getUserId(), leaveType, newRequestedDays, leaveRequestId);
            }
        }

        return updated;
    }

    @PreAuthorize("hasAnyRole('MANAGER', 'ADMIN_MANAGER', 'ADMIN')")
    @PutMapping("/updateLeaveRequest/{leaveRequestId}")
    @ResponseStatus(HttpStatus.OK)
    public LeaveRequest updateLeaveRequest(@PathVariable("leaveRequestId") Integer leaveRequestId, @RequestBody ReviewLeaveRequestDto dto)
    {
        LeaveRequest leaveRequest = leaveRequestService.getLeaveRequestById(leaveRequestId);
        LeaveType leaveType = leaveTypeService.getLeaveTypeById(leaveRequest.getLeaveType().getLeaveTypeId());
        User user = userService.getUserById(leaveRequest.getUser().getUserId());

        if (dto.getStatus() == LeaveRequestStatus.APPROVED) {
            //update work log
            List<WorkLog> workLogs = workLogService.updateWorkLogsForLeaveRequest(leaveRequest, true);
            if(leaveType.getRequiresTracking())
                userLeaveBalanceService.updateUsedDays(leaveRequest.getUser().getUserId(), leaveType, leaveRequest.getRequestedDays(), leaveRequestId);
        }

        LeaveRequest updated = leaveRequestService.updateLeaveRequest(leaveRequestId, dto.getStatus(), dto.getComment());

        if (dto.getStatus() == LeaveRequestStatus.APPROVED || dto.getStatus() == LeaveRequestStatus.REJECTED) {
            emailService.sendLeaveRequestDecisionEmail(user.getEmail(), user.getFirstName(), leaveType.getName(), leaveRequest.getStartDate(), leaveRequest.getEndDate(), dto.getStatus(), dto.getComment(), url + "/login");
        }

        return updated;
    }

    @PutMapping("/updateStatus/{leaveRequestId}/{status}")
    public LeaveRequest updateStatus(@PathVariable("leaveRequestId") Integer leaveRequestId, @PathVariable("status") LeaveRequestStatus status)
    {
        return leaveRequestService.updateStatus(leaveRequestId, status);
    }

    @PutMapping("/updateApprovedLeaveRequest/{leaveRequestId}")
    @ResponseStatus(HttpStatus.OK)
    public LeaveRequest updateApprovedLeaveRequest(@PathVariable("leaveRequestId") Integer leaveRequestId, @RequestBody LocalDate endDate)
    {
        LeaveRequest leaveRequest = leaveRequestService.getLeaveRequestById(leaveRequestId);
        LeaveType leaveType = leaveTypeService.getLeaveTypeById(leaveRequest.getLeaveType().getLeaveTypeId());

        LocalDate today = LocalDate.now();
        LocalDate oldEndDate = leaveRequest.getEndDate();
        LocalDate startDate = leaveRequest.getStartDate();

        if (leaveRequest.getStatus() != LeaveRequestStatus.APPROVED) {
            throw new BusinessException("Cererea nu este aprobată.", "INVALID_STATUS");
        }

        if (!oldEndDate.isAfter(today.minusDays(1))) {
            throw new BusinessException("Nu poți edita un concediu care s-a încheiat.", "CANNOT_EDIT_PAST_LEAVE");
        }

        if (!endDate.isBefore(oldEndDate)) {
            throw new BusinessException("Noua dată de sfârșit trebuie să fie înainte de data actuală.", "INVALID_DATE");
        }

        if (endDate.isBefore(startDate)) {
            throw new BusinessException("Noua dată de sfârșit nu poate fi înainte de data de început.", "INVALID_DATE");
        }

        boolean isOngoing = !startDate.isAfter(today) && !oldEndDate.isBefore(today);
        if (isOngoing && endDate.isBefore(today)) {
            throw new BusinessException("Poți edita doar zilele din viitor. Noua dată de sfârșit trebuie să fie cel puțin astăzi.", "CANNOT_EDIT_PAST_DAYS");
        }

        User user = userService.getUserById(leaveRequest.getUser().getUserId());
        Integer newRequestedDays = workLogService.countWorkingDays(user, startDate, endDate);
        Integer daysToRestore = leaveRequest.getRequestedDays() - newRequestedDays;

        workLogService.restoreWorkLogsForDateRange(leaveRequest, endDate.plusDays(1), oldEndDate);

        if (leaveType.getRequiresTracking() && daysToRestore > 0) {
            userLeaveBalanceService.restorePartialUsedDays(leaveRequestId, daysToRestore);
        }

        LeaveRequest updated = leaveRequestService.updateApprovedLeaveRequest(leaveRequestId, endDate, newRequestedDays);

        User approver = user.getApprover();
        if (approver != null) {
            emailService.sendLeaveRequestEditedEmail(approver.getEmail(), approver.getFirstName(), user.getFirstName(), user.getLastName(), leaveType.getName(), oldEndDate, endDate, url + "/login");
        }

        return updated;
    }
}
