package gba.leave.controller;

import gba.leave.dto.RegisterRequest;
import gba.leave.entity.Company;
import gba.leave.entity.CompanySettings;
import gba.leave.entity.FreeDay;
import gba.leave.entity.LeaveType;
import gba.leave.entity.Team;
import gba.leave.service.*;
import io.swagger.v3.oas.annotations.Operation;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping(value="/api/v1")
public class CompanyController {
    @Autowired
    CompanyService companyService;

    @Autowired
    CompanySettingsService companySettingsService;

    @Autowired
    TeamService teamService;

    @GetMapping("/getCompanies")
    @ResponseStatus(HttpStatus.OK)
    @Operation(description = "getCompanies")
    public List<Company> getCompanies() {
        return companyService.getCompanies();
    }

    @PreAuthorize("hasRole('ADMIN')")
    @PutMapping("/updateCompany/{companyId}")
    @ResponseStatus(HttpStatus.OK)
    public Company updateCompany(@PathVariable("companyId") Integer companyId, @RequestBody Company company) {
        return companyService.updateCompany(companyId, company);
    }

    @PostMapping("/addCompany")
    @ResponseStatus(HttpStatus.CREATED)
    public Company addCompany(@RequestBody RegisterRequest request) {
        return companyService.addCompany(request);
    }

    //company settings

    @GetMapping("/getCompanySettingsByCompanyId/{companyId}")
    @ResponseStatus(HttpStatus.OK)
    @Operation(description = "getCompanySettingsByCompanyId")
    public CompanySettings getCompanySettingsByCompanyId(@PathVariable("companyId") Integer companyId) {
        return companySettingsService.getCompanySettingsByCompanyId(companyId);
    }

    @PreAuthorize("hasRole('ADMIN')")
    @PutMapping("/updateCalendarVisibleForEveryone/{companyId}/{value}")
    @ResponseStatus(HttpStatus.OK)
    public CompanySettings updateCalendarVisibleForEveryone(@PathVariable("companyId") Integer companyId, @PathVariable("value") Boolean value)
    {
        return companySettingsService.updateCalendarVisibleForEveryone(companyId, value);
    }

    @PreAuthorize("hasRole('ADMIN')")
    @PutMapping("/updateFullTimeHours/{companyId}/{value}")
    @ResponseStatus(HttpStatus.OK)
    public CompanySettings updateFullTimeHours(@PathVariable("companyId") Integer companyId, @PathVariable("value") Integer value)
    {
        return companySettingsService.updateFullTimeHours(companyId, value);
    }

    @PreAuthorize("hasRole('ADMIN')")
    @PutMapping("/updatePartTimeHours/{companyId}/{value}")
    @ResponseStatus(HttpStatus.OK)
    public CompanySettings updatePartTimeHours(@PathVariable("companyId") Integer companyId, @PathVariable("value") Integer value)
    {
        return companySettingsService.updatePartTimeHours(companyId, value);
    }

    //teams

    @PreAuthorize("hasRole('ADMIN')")
    @GetMapping("/getTeams")
    @ResponseStatus(HttpStatus.OK)
    public List<Team> getTeams()
    {
        return teamService.getTeams();
    }

    @PreAuthorize("hasRole('ADMIN')")
    @GetMapping("/getTeamById/{teamId}")
    @ResponseStatus(HttpStatus.OK)
    public Team getTeamById(@PathVariable("teamId") Integer teamId)
    {
        return teamService.getTeamById(teamId);
    }

    @PreAuthorize("hasRole('ADMIN')")
    @PostMapping("/addTeam")
    @ResponseStatus(HttpStatus.CREATED)
    @Operation(description = "addTeam")
    public Team addTeam(@RequestBody Team team)
    {
        return teamService.addTeam(team);
    }

    @PreAuthorize("hasRole('ADMIN')")
    @PutMapping("/updateTeam/{teamId}")
    @ResponseStatus(HttpStatus.OK)
    public Team updateTeam(@PathVariable("teamId") Integer teamId, @RequestBody Team team)
    {
        return teamService.updateTeam(teamId, team);
    }

    @PreAuthorize("hasRole('ADMIN')")
    @DeleteMapping("/deleteTeam/{teamId}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void deleteTeam(@PathVariable("teamId") Integer teamId)
    {
        teamService.deleteTeam(teamId);
    }

}