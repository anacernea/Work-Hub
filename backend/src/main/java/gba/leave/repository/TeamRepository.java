package gba.leave.repository;

import gba.leave.entity.Company;
import gba.leave.entity.Team;
import gba.leave.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface TeamRepository extends JpaRepository<Team, Integer>, JpaSpecificationExecutor<Team>
{
    List<Team> findByCompany(Company company);
    Optional<Team> findByManager(User manager);
}
