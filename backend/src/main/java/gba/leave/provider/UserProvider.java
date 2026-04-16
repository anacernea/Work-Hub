package gba.leave.provider;

import gba.leave.constants.UserProfile;
import gba.leave.constants.UserStatus;
import gba.leave.constants.WorkLogStatus;
import gba.leave.dto.RegisterRequest;
import gba.leave.entity.Company;
import gba.leave.repository.CompanyRepository;
import gba.leave.service.PasswordEncryptionService;
import gba.leave.entity.User;
import gba.leave.exceptions.BusinessException;
import gba.leave.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;

import java.util.List;
import java.util.Optional;

@Component
public class UserProvider
{
    @Autowired
    UserRepository userRepository;

    @Autowired
    CompanyRepository companyRepository;

    PasswordEncryptionService passwordEncryptionService = new PasswordEncryptionService();

    @Value("${app.users.temporary-password-new-users}")
    private String tempPasswordNewUsers;

    public List<User> getUsers()
    {
        return userRepository.findAll();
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
        if(password.equals(user.getPassword())) //pt parola temporara
        {
            user.setPassword(null);
            user.setTemporaryPassword(true);
            return user;
        }
        if (!passwordEncryptionService.checkPassword(password, user.getPassword())) {
            throw new BusinessException("Parola incorecta pentru email-ul " + email, "PASS_ERR");
        }
        if(!user.isActive())
        {
            throw new BusinessException("Acest cont este inactiv.", "ERROR");
        }
        user.setPassword(null);
        return user;
    }
    public void updatePassword(String email, String temporaryPassword, String newPassword)
    {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new BusinessException(
                        "Nu exista un user cu email-ul " + email, "USER_NOT_FOUND"));
        if(!temporaryPassword.equals(user.getPassword())) //merge doar pt parole temporare necriptate
        {
            throw new BusinessException("Parola temporara incorecta pentru email-ul " + email, "PASS_ERR");
        }
        String encodedPassword = passwordEncryptionService.encryptPassword(newPassword);

        user.setPassword(encodedPassword);
        userRepository.save(user);
    }

    public User addUser(User user)
    {
        Company company = companyRepository.findById(1).orElseThrow(() -> new BusinessException(
            "Nu exista compania" , "COMPANY_NOT_FOUND"));
        user.setCompany(company);  //solutie temporara
        user.setPassword(tempPasswordNewUsers); //deocamdata toti userii noi au aceeasi parola
        return userRepository.save(user);
    }
    public User registerUser(RegisterRequest request)
    {
        Company company = request.getCompany();
        User user = request.getUser();
        user.setCompany(company);
        user.setProfile(UserProfile.ADMIN);
        user.setPassword(passwordEncryptionService.encryptPassword(request.getPassword()));
        return userRepository.save(user);
    }


    public User updateUser(Integer userId, User user)
    {
        Optional<User> userOptional = userRepository.findById(userId);
        if(userOptional.isPresent())
        {
            User oldUser = userOptional.get();
            oldUser.setFirstName(user.getFirstName());
            oldUser.setLastName(user.getLastName());
            oldUser.setEmail(user.getEmail());
            oldUser.setProfile(user.getProfile());
            oldUser.setEmploymentType(user.getEmploymentType());
            oldUser.setStatus(user.getStatus());
            return userRepository.save(oldUser);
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
