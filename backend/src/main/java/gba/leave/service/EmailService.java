package gba.leave.service;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.mail.javamail.MimeMessageHelper;
import org.springframework.stereotype.Service;

import javax.mail.internet.MimeMessage;

@Service
public class EmailService {

    @Autowired
    private JavaMailSender mailSender;

    @Value("${spring.mail.username}")
    private String email;

    public void sendResetEmail(String toEmail, String resetLink)
    {
        try {
            MimeMessage message = mailSender.createMimeMessage();
            MimeMessageHelper helper = new MimeMessageHelper(message, true, "UTF-8");

            helper.setFrom(email);
            helper.setTo(toEmail);
            helper.setSubject("Resetare parolă - Concediu Plus");

            String html = "<div style='font-family: Calibri, sans-serif; max-width: 480px; margin: 0 auto;'>"
                    + "<h2 style='color: #a40433;'>Concediu Plus</h2>"
                    + "<p>Ai solicitat resetarea parolei pentru contul tău.</p>"
                    + "<p>Apasă butonul de mai jos pentru a seta o parolă nouă. Link-ul este valabil 15 minute.</p>"
                    + "<a href='" + resetLink + "' "
                    + "style='display:inline-block; background:#a40433; color:#fff; padding:12px 24px; "
                    + "border-radius:8px; text-decoration:none; font-weight:bold; margin:16px 0;'>"
                    + "Resetează parola</a>"
                    + "</div>";

            helper.setText(html, true);
            mailSender.send(message);
        } catch (Exception e) {
            throw new RuntimeException("Eroare la trimiterea emailului de resetare", e);
        }
    }

    public void sendWelcomeEmail(String toEmail, String firstName, String lastName, String company, String tempPassword, String loginLink)
    {
        try {
            MimeMessage message = mailSender.createMimeMessage();
            MimeMessageHelper helper = new MimeMessageHelper(message, true, "UTF-8");

            helper.setFrom(email);
            helper.setTo(toEmail);
            helper.setSubject("Bun venit la Concediu Plus");

            String html = "<div style='font-family: Calibri, sans-serif; max-width: 480px; margin: 0 auto;'>"
                    + "<h2 style='color: #a40433;'>Concediu Plus</h2>"
                    + "<p>Bun venit, " + firstName + " " + lastName + "!</p>"
                    + "<p>Contul tău a fost creat de un administrator în cadrul organizației " + company + ". Poți accesa aplicația folosind datele de mai jos.</p>"
                    + "<p>Email: " + toEmail + "</p>"
                    + "<p>Parolă temporară: <code style='background:#f4f4f4; padding:2px 6px; border-radius:4px;'>" + tempPassword + "</code></p>"
                    + "<p style='color:#888; font-size:13px;'>La prima autentificare vei fi redirecționat să îți schimbi parola.</p>"
                    + "<a href='" + loginLink + "' "
                    + "style='display:inline-block; background:#a40433; color:#fff; padding:12px 24px; "
                    + "border-radius:8px; text-decoration:none; font-weight:bold; margin:16px 0;'>"
                    + "Accesează aplicația</a>"
                    + "</div>";

            helper.setText(html, true);
            mailSender.send(message);
        } catch (Exception e) {
            throw new RuntimeException("Eroare la trimiterea emailului de bun venit", e);
        }
    }
}
