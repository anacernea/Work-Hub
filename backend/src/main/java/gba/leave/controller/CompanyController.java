package gba.leave.controller;

import gba.leave.entity.Company;
import gba.leave.service.CompanyService;
import io.swagger.v3.oas.annotations.Operation;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping(value="/api/v1")
public class CompanyController
{
    @Autowired
    CompanyService companyService;

    @GetMapping("/getCompanies")
    @ResponseStatus(HttpStatus.OK)
    @Operation(description = "getCompanies")
    public List<Company> getCompanies()
    {
        return companyService.getCompanies();
    }
}