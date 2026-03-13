package gba.leave.repository;

import gba.leave.entity.FreeDay;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.stereotype.Repository;

import java.time.LocalDate;
import java.util.List;

@Repository
public interface FreeDayRepository extends JpaRepository<FreeDay, Integer>, JpaSpecificationExecutor<FreeDay>
{
    List<FreeDay> findByDateBetween(LocalDate startDate, LocalDate endDate);
}

