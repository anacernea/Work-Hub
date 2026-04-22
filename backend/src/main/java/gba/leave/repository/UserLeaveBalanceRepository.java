package gba.leave.repository;

import gba.leave.entity.UserLeaveBalance;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.stereotype.Repository;

@Repository
public interface UserLeaveBalanceRepository extends JpaRepository<UserLeaveBalance, Integer>, JpaSpecificationExecutor<UserLeaveBalance>
{

}
