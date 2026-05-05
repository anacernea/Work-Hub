package gba.leave.repository;

import gba.leave.entity.Company;
import gba.leave.entity.FreeDay;
import gba.leave.entity.LeaveType;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.stereotype.Repository;

import java.time.LocalDate;
import java.util.List;

@Repository
public interface FreeDayRepository extends JpaRepository<FreeDay, Integer>, JpaSpecificationExecutor<FreeDay>
{
    List<FreeDay> findByDateBetween(LocalDate startDate, LocalDate endDate);
    List<FreeDay> findByCompany(Company company);
    List<FreeDay> findByCompanyAndDateBetween(Company company, LocalDate startDate, LocalDate endDate);
}

