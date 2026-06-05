package gba.leave.provider;

import gba.leave.constants.UserEmploymentType;
import gba.leave.constants.UserProfile;
import gba.leave.constants.UserStatus;
import gba.leave.constants.WorkLogStatus;
import org.springframework.security.core.context.SecurityContextHolder;
import gba.leave.dto.RegisterRequest;
import gba.leave.entity.Company;
import gba.leave.entity.Team;
import gba.leave.repository.TeamRepository;
import gba.leave.service.PasswordEncryptionService;
import gba.leave.entity.User;
import gba.leave.exceptions.BusinessException;
import gba.leave.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.util.Collections;
import java.util.List;
import java.util.Optional;

@Component
public class UserProvider
{
    @Autowired
    UserRepository userRepository;

    @Autowired
    TeamRepository teamRepository;

    @Autowired
    WorkLogProvider workLogProvider;

    PasswordEncryptionService passwordEncryptionService = new PasswordEncryptionService();

    @Value("${app.users.temporary-password-new-users}")
    private String tempPasswordNewUsers;

    private void validatePassword(String password)
    {
        if (password == null || password.length() < 8) {
            throw new BusinessException("Parola trebuie să aibă cel puțin 8 caractere.", "INVALID_PASSWORD");
        }
        if (password.chars().noneMatch(Character::isUpperCase)) {
            throw new BusinessException("Parola trebuie să conțină cel puțin o literă mare.", "INVALID_PASSWORD");
        }
        if (password.chars().noneMatch(Character::isLowerCase)) {
            throw new BusinessException("Parola trebuie să conțină cel puțin o literă mică.", "INVALID_PASSWORD");
        }
        if (password.chars().allMatch(c -> Character.isLetterOrDigit(c))) {
            throw new BusinessException("Parola trebuie să conțină cel puțin un caracter special.", "INVALID_PASSWORD");
        }
    }

    public User getUserById(Integer userId)
    {
        return userRepository.findById(userId).orElseThrow(() -> new BusinessException("User not found", "USER_NOT_FOUND"));
    }

    public List<User> getUsers()
    {
        String adminEmail = SecurityContextHolder.getContext().getAuthentication().getName();
        User admin = userRepository.findByEmail(adminEmail)
                .orElseThrow(() -> new BusinessException("Userul nu exista", "USER_NOT_FOUND"));
        return userRepository.findByCompany(admin.getCompany());
    }

    public List<User> getActiveUsers()
    {
        String adminEmail = SecurityContextHolder.getContext().getAuthentication().getName();
        User admin = userRepository.findByEmail(adminEmail)
                .orElseThrow(() -> new BusinessException("Userul nu exista", "USER_NOT_FOUND"));
        return userRepository.findByCompanyAndStatus(admin.getCompany(), UserStatus.ACTIV);
    }
    public List<User> getUsersByStatus(UserStatus status)
    {
        return userRepository.findByStatus(status);
    }
    public User getUserByEmailAndPassword(String email, String password)
    {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new BusinessException(
                        "Nu exista un user cu email-ul " + email, "USER_NOT_FOUND"));
        if(!user.isActive())
        {
            throw new BusinessException("Acest cont este inactiv.", "ERROR");
        }
        if (!passwordEncryptionService.checkPassword(password, user.getPassword())) {
            throw new BusinessException("Parola incorecta pentru email-ul " + email, "PASS_ERR");
        }
        if (password.equals(tempPasswordNewUsers)) {
            user.setPassword(null);
            user.setTemporaryPassword(true);
            return user;
        }
        user.setPassword(null);
        return user;
    }

    public List<User> getUsersByTeam()
    {
        String managerEmail = SecurityContextHolder.getContext().getAuthentication().getName();
        User manager = userRepository.findByEmail(managerEmail)
                .orElseThrow(() -> new BusinessException("Userul nu exista", "USER_NOT_FOUND"));
        Optional<Team> team = teamRepository.findByManager(manager);
        return team.map(t -> userRepository.findByTeamAndStatus(t, UserStatus.ACTIV)).orElse(Collections.emptyList());
    }

    public void updatePassword(String email, String temporaryPassword, String newPassword)
    {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new BusinessException(
                        "Nu exista un user cu email-ul " + email, "USER_NOT_FOUND"));
        if(!passwordEncryptionService.checkPassword(temporaryPassword, user.getPassword()))
        {
            throw new BusinessException("Parola temporara incorecta pentru email-ul " + email, "PASS_ERR");
        }
        validatePassword(newPassword);
        String encodedPassword = passwordEncryptionService.encryptPassword(newPassword);

        user.setPassword(encodedPassword);
        userRepository.save(user);
    }

    @Transactional
    public User addUser(User user)
    {
        String adminEmail = SecurityContextHolder.getContext().getAuthentication().getName(); //ia emailul adminului din sesiune
        User admin = userRepository.findByEmail(adminEmail)
                .orElseThrow(() -> new BusinessException("Userul nu exista", "USER_NOT_FOUND"));
        user.setCompany(admin.getCompany());
        user.setPassword(passwordEncryptionService.encryptPassword(tempPasswordNewUsers));
        return userRepository.save(user);
    }
    public User registerUser(RegisterRequest request)
    {
        validatePassword(request.getPassword());
        Company company = request.getCompany();
        User user = request.getUser();
        user.setCompany(company);
        user.setProfile(UserProfile.ADMIN_MANAGER);
        user.setEmploymentType(UserEmploymentType.FULL_TIME);
        user.setPassword(passwordEncryptionService.encryptPassword(request.getPassword()));
        user.setStatus(UserStatus.ACTIV);
        return userRepository.save(user);
    }


    @Transactional
    public User updateUser(Integer userId, User user)
    {
        Optional<User> userOptional = userRepository.findById(userId);
        if(userOptional.isPresent())
        {
            User oldUser = userOptional.get();

            boolean isCurrentlyAdmin = oldUser.getProfile() == UserProfile.ADMIN
                    || oldUser.getProfile() == UserProfile.ADMIN_MANAGER;
            boolean isCurrentlyActive = oldUser.getStatus() == UserStatus.ACTIV;
            boolean losesAdminRole = user.getProfile() != UserProfile.ADMIN
                    && user.getProfile() != UserProfile.ADMIN_MANAGER;
            boolean becomesInactiveNow = user.getStatus() == UserStatus.INACTIV
                    && oldUser.getStatus() != UserStatus.INACTIV;

            if (isCurrentlyAdmin && isCurrentlyActive && (losesAdminRole || becomesInactiveNow)) {
                long activeAdminsCount = userRepository.findByCompanyAndStatus(oldUser.getCompany(), UserStatus.ACTIV)
                        .stream()
                        .filter(u -> u.getProfile() == UserProfile.ADMIN || u.getProfile() == UserProfile.ADMIN_MANAGER)
                        .filter(u -> !u.getUserId().equals(oldUser.getUserId()))
                        .count();
                if (activeAdminsCount == 0) {
                    throw new BusinessException(
                            "Trebuie să existe cel puțin un administrator activ în companie.",
                            "LAST_ADMIN_ERROR"
                    );
                }
            }

            boolean wasManager = oldUser.getProfile() == UserProfile.MANAGER
                    || oldUser.getProfile() == UserProfile.ADMIN_MANAGER;
            boolean becomesUser = user.getProfile() == UserProfile.USER;
            if (wasManager && becomesUser) {
                teamRepository.findByManager(oldUser).ifPresent(t -> {
                    t.setManager(null);
                    teamRepository.save(t);
                    List<User> members = userRepository.findByTeam(t);
                    members.stream()
                            .filter(m -> oldUser.equals(m.getApprover()))
                            .forEach(m -> m.setApprover(null));
                    userRepository.saveAll(members);
                });
            }

            boolean becomesInactive = user.getStatus() == UserStatus.INACTIV
                    && oldUser.getStatus() != UserStatus.INACTIV;
            if (becomesInactive) {
                teamRepository.findByManager(oldUser).ifPresent(t -> {
                    t.setManager(null);
                    teamRepository.save(t);
                    List<User> members = userRepository.findByTeam(t);
                    members.stream()
                            .filter(m -> oldUser.equals(m.getApprover()))
                            .forEach(m -> m.setApprover(null));
                    userRepository.saveAll(members);
                });
                List<User> approvedByThis = userRepository.findByApprover(oldUser);
                approvedByThis.forEach(m -> m.setApprover(null));
                userRepository.saveAll(approvedByThis);
                user.setTeam(null);
                user.setApprover(null);
            }

            boolean employmentTypeChanged = user.getEmploymentType() != null && !user.getEmploymentType().equals(oldUser.getEmploymentType());

            oldUser.setFirstName(user.getFirstName());
            oldUser.setLastName(user.getLastName());
            oldUser.setEmail(user.getEmail());
            oldUser.setProfile(user.getProfile());
            oldUser.setEmploymentType(user.getEmploymentType());
            oldUser.setStatus(user.getStatus());
            oldUser.setBirthday(user.getBirthday());
            oldUser.setEmploymentDate(user.getEmploymentDate());
            oldUser.setJobTitle(user.getJobTitle());

            if (user.getTeam() != null && user.getTeam().getTeamId() != null) {
                Team team = teamRepository.findById(user.getTeam().getTeamId())
                        .orElseThrow(() -> new BusinessException("Echipa nu a fost gasita", "TEAM_NOT_FOUND"));
                oldUser.setTeam(team);
            } else {
                oldUser.setTeam(null);
            }

            if (user.getApprover() != null && user.getApprover().getUserId() != null) {
                User approver = userRepository.findById(user.getApprover().getUserId())
                        .orElseThrow(() -> new BusinessException("Approver-ul nu a fost gasit", "USER_NOT_FOUND"));
                oldUser.setApprover(approver);
            } else {
                oldUser.setApprover(null);
            }

            User savedUser = userRepository.save(oldUser);

            if (employmentTypeChanged) {
                workLogProvider.updateWorkLogsFromTodayForUser(savedUser);
            }

            return savedUser;
        }
        else
        {
            throw new BusinessException("User not found", "USER_NOT_FOUND");
        }
    }

    public void deleteUser(Integer userId)
    {
        userRepository.deleteById(userId);
    }
}
