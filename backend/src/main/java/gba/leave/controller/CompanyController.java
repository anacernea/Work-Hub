package gba.leave.controller;

import gba.leave.dto.RegisterRequest;
import gba.leave.entity.Company;
import gba.leave.service.CompanyService;
import gba.leave.service.UserService;
import io.swagger.v3.oas.annotations.Operation;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

import javax.transaction.Transactional;
import java.util.List;

@RestController
@RequestMapping(value="/api/v1")
public class CompanyController
{
    @Autowired
    CompanyService companyService;

    @Autowired
    UserService userService;

    @GetMapping("/getCompanies")
    @ResponseStatus(HttpStatus.OK)
    @Operation(description = "getCompanies")
    public List<Company> getCompanies()
    {
        return companyService.getCompanies();
    }

    @Transactional
    @PostMapping("/addCompany")
    @ResponseStatus(HttpStatus.CREATED)
    public Company addCompany(@RequestBody RegisterRequest request)
    {
        Company savedCompany = companyService.addCompany(request.getCompany());
        request.setCompany(savedCompany);
        userService.registerUser(request);
        return savedCompany;
    }
}