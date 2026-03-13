package gba.leave.controller;

import gba.leave.constants.LeaveRequestStatus;
import gba.leave.constants.LeaveTypeCode;
import gba.leave.entity.FreeDay;
import gba.leave.entity.LeaveRequest;
import gba.leave.entity.LeaveType;
import gba.leave.entity.WorkLog;
import gba.leave.service.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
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


    @GetMapping("/getFreeDays")
    @ResponseStatus(HttpStatus.OK)
    public List<FreeDay> getFreeDays()
    {
        return freeDayService.getFreeDays();
    }

    @GetMapping("/getLeaveTypes")
    @ResponseStatus(HttpStatus.OK)
    public List<LeaveType> getLeaveTypes()
    {
        return leaveTypeService.getLeaveTypes();
    }

    @GetMapping("/getLeaveTypesByRequiresTrackingTrue")
    @ResponseStatus(HttpStatus.OK)
    public List<LeaveType> getLeaveTypesByRequiresTrackingTrue()
    {
        return leaveTypeService.getLeaveTypesByRequiresTrackingTrue();
    }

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

