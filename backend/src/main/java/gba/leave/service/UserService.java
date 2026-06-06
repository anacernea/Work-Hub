package gba.leave.service;

import gba.leave.constants.UserStatus;
import gba.leave.dto.RegisterRequest;
import gba.leave.entity.User;
import gba.leave.provider.UserProvider;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;

import java.util.List;


@Component
public class UserService
{
    @Autowired
    UserProvider userProvider;

    @Autowired
    EmailService emailService;

    @Value("${app.users.temporary-password-new-users}")
    private String tempPasswordNewUsers;

    @Value("${app.frontend.url}")
    private String url;

    public User getUserById(Integer userId)
    {
        return userProvider.getUserById(userId);
    }

    public List<User> getUsers()
    {
        return userProvider.getUsers();
    }

    public List<User> getActiveUsers()
    {
        return userProvider.getActiveUsers();
    }

    public List<User> getUsersByStatus(UserStatus status)
    {
        return userProvider.getUsersByStatus(status);
    }
    public User getUserByEmailAndPassword(String email, String password)
    {
        return userProvider.getUserByEmailAndPassword(email, password);
    }
    public void updatePassword(String email, String temporaryPassword, String newPassword)
    {
        userProvider.updatePassword(email, temporaryPassword, newPassword);
    }
    public User addUser(User user)
    {
        User savedUser = userProvider.addUser(user);
        emailService.sendWelcomeEmail(savedUser.getEmail(), savedUser.getFirstName(), savedUser.getLastName(), savedUser.getCompany().getName(), tempPasswordNewUsers, url + "/login");
        return savedUser;
    }
    public User registerUser(RegisterRequest request) {
        return userProvider.registerUser(request);
    }
    public User updateUser(Integer userId, User user) {
        return userProvider.updateUser(userId, user);
    }
    public void deleteUser(Integer userId)
    {
        userProvider.deleteUser(userId);
    }

    public List<User> getUserByTeam()
    {
        return userProvider.getUsersByTeam();
    }
}
