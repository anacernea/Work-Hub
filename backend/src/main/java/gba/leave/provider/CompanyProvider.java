package gba.leave.provider;

import gba.leave.entity.Company;
import gba.leave.repository.CompanyRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Component;

import java.util.List;

@Component
public class CompanyProvider
{
    @Autowired
    CompanyRepository companyRepository;

    public List<Company> getCompanies()
    {
        return companyRepository.findAll();
    }

    public Company addCompany(Company company)
    {
        return companyRepository.save(company);
    }

    public Company updateCompany(Integer companyId, Company company)
    {
        Company oldCompany = companyRepository.findById(companyId).orElseThrow(() -> new RuntimeException("Company not found"));
        oldCompany.setName(company.getName());
        return companyRepository.save(oldCompany);
    }
}