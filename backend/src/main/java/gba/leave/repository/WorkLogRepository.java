package gba.leave.repository;

import gba.leave.constants.UserEmploymentType;
import gba.leave.constants.UserStatus;
import gba.leave.constants.WorkLogStatus;
import gba.leave.entity.Company;
import gba.leave.entity.WorkLog;
import gba.leave.entity.WorkLogId;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.time.LocalDate;
import java.util.List;


@Repository
public interface WorkLogRepository extends JpaRepository<WorkLog, WorkLogId>, JpaSpecificationExecutor<WorkLog>
{
    List<WorkLog> findByDateBetween(LocalDate startDate, LocalDate endDate);
    List<WorkLog> findByUser_CompanyAndDateBetween(Company company, LocalDate startDate, LocalDate endDate);
    List<WorkLog> findByUser_UserIdAndDateBetween(Integer userId, LocalDate start, LocalDate end);
    List<WorkLog> findByUser_Company_CompanyIdAndUser_EmploymentTypeAndUser_StatusAndDateBetween(
            Integer companyId, UserEmploymentType employmentType, UserStatus userStatus, LocalDate start, LocalDate end);
    @Query(" select distinct wl.status from WorkLog wl where wl.user.userId = :userId and wl.date between :startDate and :endDate")
    List<WorkLogStatus> findDistinctStatusesForUserAndMonth(Integer userId, LocalDate startDate, LocalDate endDate);

}

