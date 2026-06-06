package gba.leave.service;

import gba.leave.config.JwtUtil;
import gba.leave.entity.User;
import java.util.Optional;
import gba.leave.exceptions.BusinessException;
import gba.leave.provider.UserProvider;
import gba.leave.repository.UserRepository;
import io.jsonwebtoken.Claims;
import io.jsonwebtoken.JwtException;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

@Service
public class PasswordResetService {

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private UserProvider userProvider;

    @Autowired
    private EmailService emailService;

    @Autowired
    private JwtUtil jwtUtil;

    @Value("${app.frontend.url}") // de la frontend
    private String url;

    private final PasswordEncryptionService passwordEncryptionService = new PasswordEncryptionService();

    public void requestReset(String email) 
    {
        Optional<User> userOptional = userRepository.findByEmail(email);
        if (userOptional.isPresent()) {
            String token = jwtUtil.generatePasswordResetToken(email);
            String resetLink = url + "/reset-password?token=" + token;
            emailService.sendResetEmail(email, resetLink);
        }
    }

    public void resetPassword(String token, String newPassword)
    {
        Claims claims;
        try {
            claims = jwtUtil.extractClaims(token);
        } catch (JwtException | IllegalArgumentException e) {
            throw new BusinessException("Link de resetare invalid sau expirat.", "INVALID_TOKEN");
        }

        if (!"password_reset".equals(claims.get("type"))) {
            throw new BusinessException("Link de resetare invalid.", "INVALID_TOKEN");
        }

        String email = claims.getSubject();
        User user = userRepository.findByEmail(email).orElseThrow(() -> new BusinessException("Utilizatorul nu există.", "USER_NOT_FOUND"));

        userProvider.validatePassword(newPassword);
        user.setPassword(passwordEncryptionService.encryptPassword(newPassword));
        userRepository.save(user);
    }
}
