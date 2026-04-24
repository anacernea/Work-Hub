package gba.leave.repository;

import gba.leave.entity.UserLeaveBalance;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface UserLeaveBalanceRepository extends JpaRepository<UserLeaveBalance, Integer>, JpaSpecificationExecutor<UserLeaveBalance>
{
    List<UserLeaveBalance> findByUser_UserId(Integer userId);
}
