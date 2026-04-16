package gba.leave.service;

import gba.leave.entity.Company;
import gba.leave.provider.CompanyProvider;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Component;

import java.util.List;

@Component
public class CompanyService
{
    @Autowired
    CompanyProvider companyProvider;

    public List<Company> getCompanies()
    {
        return companyProvider.getCompanies();
    }

    public Company addCompany(Company company)
        {
        return companyProvider.addCompany(company);
        }
}