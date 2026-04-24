package gba.leave.controller;

import gba.leave.constants.LeaveRequestStatus;
import gba.leave.constants.LeaveTypeCode;
import gba.leave.entity.*;
import gba.leave.service.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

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
    private UserDaysService userDaysService;

    @Autowired
    private WorkLogService workLogService;

    @Autowired
    private UserLeaveBalanceService userLeaveBalanceService;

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
        LeaveType updatedLeaveType =  leaveTypeService.updateLeaveType(leaveTypeId, leaveType);
        if(updatedLeaveType.getRequiresTracking())
            userLeaveBalanceService.addUserLeaveBalancesForLeaveType(updatedLeaveType);
        return updatedLeaveType;
    }

    // leave balance

    @PreAuthorize("hasRole('ADMIN')")
    @GetMapping("/getUserLeaveBalances")
    @ResponseStatus(HttpStatus.OK)
    public List<UserLeaveBalance> getUserLeaveBalances(){return userLeaveBalanceService.getUserLeaveBalances();}

    //doar pt leave types active
    @GetMapping("/getUserLeaveBalancesByUserId/{userId}")
    @ResponseStatus(HttpStatus.OK)
    public List<UserLeaveBalance> getUserLeaveBalancesByUserId(@PathVariable("userId") Integer userId)
    {
        return userLeaveBalanceService.getUserLeaveBalancesByUserId(userId);
    }

    //leave requests
    @GetMapping("/getLeaveRequestsByUserId/{userId}")
    @ResponseStatus(HttpStatus.OK)
    public List<LeaveRequest> getLeaveRequestsByUserId(@PathVariable("userId") Integer userId)
    {
        return leaveRequestService.getLeaveRequestsByUserId(userId);
    }

    @PostMapping("/addLeaveRequest")
    @ResponseStatus(HttpStatus.CREATED)
    public LeaveRequest addLeaveRequest(@RequestBody LeaveRequest leaveRequest)
    {
        //LeaveRequest savedLeaveRequest = leaveRequestService.addLeaveRequest(leaveRequest);
        Boolean isIncrement = true;
        Integer year = leaveRequest.getStartDate().getYear();
        Boolean isAdded = true;
        LeaveType leaveType = leaveTypeService.getLeaveTypeById(leaveRequest.getLeaveType().getLeaveTypeId());

        //update zile doar pentru concediu de odihna si special
        if(leaveType.getRequiresTracking())
        {
            userDaysService.updateUsedDays(leaveRequest.getUser().getUserId(), leaveRequest.getLeaveType().getLeaveTypeId(), year,
                    leaveRequest.getRequestedDays(), isIncrement);
        }

        //update work log
        List<WorkLog> workLogs = workLogService.updateWorkLogsForLeaveRequest(leaveRequest, isAdded);

        return leaveRequestService.addLeaveRequest(leaveRequest);
    }

    @DeleteMapping("/deleteLeaveRequest/{id}")
    @ResponseStatus(HttpStatus.OK)
    public void deleteLeaveRequest(@PathVariable("id") Integer leaveRequestId)
    {
        LeaveRequest leaveRequest = leaveRequestService.getLeaveRequestById(leaveRequestId);
        Boolean isIncrement = false;
        Integer year = leaveRequest.getStartDate().getYear();
        Boolean isAdded = false;
        LeaveType leaveType = leaveTypeService.getLeaveTypeById(leaveRequest.getLeaveType().getLeaveTypeId());

        if(leaveType.getRequiresTracking())
        {
            userDaysService.updateUsedDays(leaveRequest.getUser().getUserId(), leaveRequest.getLeaveType().getLeaveTypeId(), year,
                    leaveRequest.getRequestedDays(), isIncrement);
        }

        List<WorkLog> workLogs = workLogService.updateWorkLogsForLeaveRequest(leaveRequest, isAdded);

        leaveRequestService.deleteLeaveRequest(leaveRequestId);
    }

    @PutMapping("/updateStatus/{leaveRequestId}/{status}")
    public LeaveRequest updateStatus(@PathVariable("leaveRequestId") Integer leaveRequestId, @PathVariable("status") LeaveRequestStatus status)
    {
        return leaveRequestService.updateStatus(leaveRequestId, status);
    }
}

