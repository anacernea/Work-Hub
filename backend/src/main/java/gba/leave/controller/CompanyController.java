package gba.leave.controller;

import gba.leave.dto.RegisterRequest;
import gba.leave.entity.Company;
import gba.leave.entity.CompanySettings;
import gba.leave.entity.FreeDay;
import gba.leave.entity.LeaveType;
import gba.leave.service.*;
import io.swagger.v3.oas.annotations.Operation;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping(value="/api/v1")
public class CompanyController
{
    @Autowired
    CompanyService companyService;

    @Autowired
    CompanySettingsService companySettingsService;

    @Autowired
    private FreeDayService freeDayService;

    @Autowired
    private LeaveTypeService leaveTypeService;

    @GetMapping("/getCompanies")
    @ResponseStatus(HttpStatus.OK)
    @Operation(description = "getCompanies")
    public List<Company> getCompanies()
    {
        return companyService.getCompanies();
    }

    @PostMapping("/addCompany")
    @ResponseStatus(HttpStatus.CREATED)
    public Company addCompany(@RequestBody RegisterRequest request)
    {
        return companyService.addCompany(request);
    }

    //company settings

    @PreAuthorize("hasRole('ADMIN')")
    @GetMapping("/getCompanySettingsByCompanyId/{companyId}")
    @ResponseStatus(HttpStatus.OK)
    @Operation(description = "getCompanySettingsByCompanyId")
    public CompanySettings getCompanySettingsByCompanyId(@PathVariable("companyId") Integer companyId)
    {
        return companySettingsService.getCompanySettingsByCompanyId(companyId);
    }

    @PreAuthorize("hasRole('ADMIN')")
    @PostMapping("/addFreeDay")
    @ResponseStatus(HttpStatus.CREATED)
    public FreeDay addFreeDay(@RequestBody FreeDay freeDay)
    {
        return freeDayService.addFreeDay(freeDay);
    }

    @PreAuthorize("hasRole('ADMIN')")
    @PostMapping("/addLeaveType")
    @ResponseStatus(HttpStatus.CREATED)
    public LeaveType addLeaveType(@RequestBody LeaveType leaveType)
    {
        return leaveTypeService.addLeaveType(leaveType);
    }
}