package gba.leave.repository;

import gba.leave.entity.Company;
import gba.leave.entity.LeaveRequest;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.time.LocalDate;
import java.util.List;

@Repository
public interface LeaveRequestRepository extends JpaRepository<LeaveRequest, Integer>, JpaSpecificationExecutor<LeaveRequest>
{
    @Query("select l from LeaveRequest l where l.user.userId = :userId")
    List<LeaveRequest> findLeaveRequestsByUserId(Integer userId);

    @Query("select l from LeaveRequest l where l.user.approver.userId = :approverId")
    List<LeaveRequest> findLeaveRequestsByApproverId(Integer approverId);

    @Query("select l from LeaveRequest l where l.user.company = :company " +
           "and l.startDate <= :date and l.endDate >= :date and l.status = 'APPROVED'")
    List<LeaveRequest> findApprovedByCompanyAndDate(Company company, LocalDate date);
}

