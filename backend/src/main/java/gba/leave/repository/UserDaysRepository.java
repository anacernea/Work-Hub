package gba.leave.repository;

import gba.leave.entity.UserDays;
import gba.leave.entity.UserDaysId;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Set;


@Repository
public interface UserDaysRepository extends JpaRepository<UserDays, UserDaysId>, JpaSpecificationExecutor<UserDays>
{
    List<UserDays> findByLeaveType_LeaveTypeIdAndYear(Integer leaveTypeId, Integer year);

    @Query("select distinct ud.year from UserDays ud order by ud.year")
    Set<Integer> findDistinctYears();
}

