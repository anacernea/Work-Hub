package gba.leave.repository;

import gba.leave.constants.LeaveTypeStatus;
import gba.leave.constants.UserLeaveBalanceType;
import gba.leave.entity.Company;
import gba.leave.entity.LeaveType;
import gba.leave.entity.User;
import gba.leave.entity.UserLeaveBalance;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface UserLeaveBalanceRepository extends JpaRepository<UserLeaveBalance, Integer>, JpaSpecificationExecutor<UserLeaveBalance>
{
    List<UserLeaveBalance> findByUser_UserId(Integer userId);

    boolean existsByUserAndLeaveTypeAndSourceYear(User user, LeaveType leaveType, Integer sourceYear);

    boolean existsByUserAndLeaveTypeAndSourceYearAndType(User user, LeaveType leaveType, Integer sourceYear, UserLeaveBalanceType type);

    Optional<UserLeaveBalance> findByUserAndLeaveTypeAndSourceYearAndType(User user, LeaveType leaveType, Integer sourceYear, UserLeaveBalanceType type);

    List<UserLeaveBalance> findByUser_UserIdAndLeaveType_Status(Integer userId, LeaveTypeStatus status);

    List<UserLeaveBalance> findByUser_UserIdAndLeaveType_LeaveTypeIdAndTypeOrderByValidUntilAsc(Integer userId, Integer leaveTypeId, UserLeaveBalanceType type);

    List<UserLeaveBalance> findByUser_Company(Company company);
}
