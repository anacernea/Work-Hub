package gba.leave.repository;

import gba.leave.entity.LeaveRequestBalanceUsage;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Repository
public interface LeaveRequestBalanceUsageRepository extends JpaRepository<LeaveRequestBalanceUsage, Integer>
{
    List<LeaveRequestBalanceUsage> findByLeaveRequest_LeaveRequestId(Integer leaveRequestId);

    @Transactional
    void deleteByLeaveRequest_LeaveRequestId(Integer leaveRequestId);
}
