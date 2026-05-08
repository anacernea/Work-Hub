package gba.leave.repository;


import gba.leave.constants.UserStatus;
import gba.leave.entity.Company;
import gba.leave.entity.User;
import gba.leave.entity.UserDays;
import gba.leave.entity.UserDaysId;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface UserRepository extends JpaRepository<User, Integer>, JpaSpecificationExecutor<User>
{

    @Query("SELECT u FROM User u WHERE u.email = :email AND u.password = :password")
    Optional<User> findByEmailAndPassword(String email, String password);

    @Query("SELECT u FROM User u WHERE u.email = :email")
    Optional<User> findByEmail(String email);

    List<User> findByStatus(UserStatus status);

    List<User> findByCompany(Company company);

    List<User> findByCompanyAndStatus(Company company, UserStatus status);

    List<User> findByTeam(gba.leave.entity.Team team);

    List<User> findByTeamAndStatus(gba.leave.entity.Team team, UserStatus status);

    List<User> findByApprover(User approver);
}

