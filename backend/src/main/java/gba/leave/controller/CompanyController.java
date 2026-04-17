package gba.leave.controller;

import gba.leave.dto.RegisterRequest;
import gba.leave.entity.Company;
import gba.leave.entity.CompanySettings;
import gba.leave.service.CompanyService;
import gba.leave.service.CompanySettingsService;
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
}