package gba.leave.service;

import gba.leave.constants.LeaveRequestStatus;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.mail.javamail.MimeMessageHelper;
import org.springframework.stereotype.Service;

import javax.mail.internet.MimeMessage;
import java.time.LocalDate;
import java.time.format.DateTimeFormatter;

@Service
public class EmailService {

    private static final DateTimeFormatter DATE_FORMATTER = DateTimeFormatter.ofPattern("dd.MM.yyyy");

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

    public void sendLeaveRequestDecisionEmail(String toEmail, String firstName, String leaveTypeName, LocalDate startDate, LocalDate endDate, LeaveRequestStatus status, String comment, String appLink)
    {
        boolean approved = status == LeaveRequestStatus.APPROVED;
        try {
            MimeMessage message = mailSender.createMimeMessage();
            MimeMessageHelper helper = new MimeMessageHelper(message, true, "UTF-8");

            helper.setFrom(email);
            helper.setTo(toEmail);
            helper.setSubject(approved ? "Cererea ta de concediu a fost aprobată" : "Cererea ta de concediu a fost respinsă");

            String html = "<div style='font-family: Calibri, sans-serif; max-width: 480px; margin: 0 auto;'>"
                    + "<h2 style='color: #a40433;'>Concediu Plus</h2>"
                    + "<p>Salut, " + firstName + "!</p>"
                    + "<p>Cererea ta de concediu (" + leaveTypeName + ", " + startDate.format(DATE_FORMATTER) + " - " + endDate.format(DATE_FORMATTER) + ") a fost "
                    + (approved ? "aprobată" : "respinsă") + ".</p>"
                    + "<a href='" + appLink + "' "
                    + "style='display:inline-block; background:#a40433; color:#fff; padding:12px 24px; "
                    + "border-radius:8px; text-decoration:none; font-weight:bold; margin:16px 0;'>"
                    + "Vezi în aplicație</a>"
                    + "</div>";

            helper.setText(html, true);
            mailSender.send(message);
        } catch (Exception e) {
            throw new RuntimeException("Eroare la trimiterea emailului de notificare", e);
        }
    }

    public void sendNewLeaveRequestEmail(String toEmail, String managerFirstName, String employeeFirstName, String employeeLastName, String leaveTypeName, LocalDate startDate, LocalDate endDate, String appLink)
    {
        try {
            MimeMessage message = mailSender.createMimeMessage();
            MimeMessageHelper helper = new MimeMessageHelper(message, true, "UTF-8");

            helper.setFrom(email);
            helper.setTo(toEmail);
            helper.setSubject("Cerere nouă de concediu - " + employeeFirstName + " " + employeeLastName);

            String html = "<div style='font-family: Calibri, sans-serif; max-width: 480px; margin: 0 auto;'>"
                    + "<h2 style='color: #a40433;'>Concediu Plus</h2>"
                    + "<p>Salut, " + managerFirstName + "!</p>"
                    + "<p>" + employeeFirstName + " " + employeeLastName + " a trimis o cerere de concediu ("
                    + leaveTypeName + ", " + startDate.format(DATE_FORMATTER) + " - " + endDate.format(DATE_FORMATTER)
                    + ") care necesită aprobarea ta.</p>"
                    + "<a href='" + appLink + "' "
                    + "style='display:inline-block; background:#a40433; color:#fff; padding:12px 24px; "
                    + "border-radius:8px; text-decoration:none; font-weight:bold; margin:16px 0;'>"
                    + "Vezi cererea</a>"
                    + "</div>";

            helper.setText(html, true);
            mailSender.send(message);
        } catch (Exception e) {
            throw new RuntimeException("Eroare la trimiterea emailului de notificare", e);
        }
    }

    public void sendLeaveRequestCancelledEmail(String toEmail, String managerFirstName, String employeeFirstName, String employeeLastName, String leaveTypeName, LocalDate startDate, LocalDate endDate, String appLink)
    {
        try {
            MimeMessage message = mailSender.createMimeMessage();
            MimeMessageHelper helper = new MimeMessageHelper(message, true, "UTF-8");

            helper.setFrom(email);
            helper.setTo(toEmail);
            helper.setSubject("Concediu anulat - " + employeeFirstName + " " + employeeLastName);

            String html = "<div style='font-family: Calibri, sans-serif; max-width: 480px; margin: 0 auto;'>"
                    + "<h2 style='color: #a40433;'>Concediu Plus</h2>"
                    + "<p>Salut, " + managerFirstName + "!</p>"
                    + "<p>" + employeeFirstName + " " + employeeLastName + " și-a anulat concediul aprobat ("
                    + leaveTypeName + ", " + startDate.format(DATE_FORMATTER) + " - " + endDate.format(DATE_FORMATTER)
                    + ").</p>"
                    + "<a href='" + appLink + "' "
                    + "style='display:inline-block; background:#a40433; color:#fff; padding:12px 24px; "
                    + "border-radius:8px; text-decoration:none; font-weight:bold; margin:16px 0;'>"
                    + "Vezi în aplicație</a>"
                    + "</div>";

            helper.setText(html, true);
            mailSender.send(message);
        } catch (Exception e) {
            throw new RuntimeException("Eroare la trimiterea emailului de notificare", e);
        }
    }

    public void sendLeaveRequestEditedEmail(String toEmail, String managerFirstName, String employeeFirstName, String employeeLastName, String leaveTypeName, LocalDate oldEndDate, LocalDate newEndDate, String appLink)
    {
        try {
            MimeMessage message = mailSender.createMimeMessage();
            MimeMessageHelper helper = new MimeMessageHelper(message, true, "UTF-8");

            helper.setFrom(email);
            helper.setTo(toEmail);
            helper.setSubject("Concediu modificat - " + employeeFirstName + " " + employeeLastName);

            String html = "<div style='font-family: Calibri, sans-serif; max-width: 480px; margin: 0 auto;'>"
                    + "<h2 style='color: #a40433;'>Concediu Plus</h2>"
                    + "<p>Salut, " + managerFirstName + "!</p>"
                    + "<p>" + employeeFirstName + " " + employeeLastName + " și-a scurtat concediul aprobat ("
                    + leaveTypeName + ").</p>"
                    + "<p>Noua dată de final: " + newEndDate.format(DATE_FORMATTER) + " (anterior "
                    + oldEndDate.format(DATE_FORMATTER) + ")</p>"
                    + "<a href='" + appLink + "' "
                    + "style='display:inline-block; background:#a40433; color:#fff; padding:12px 24px; "
                    + "border-radius:8px; text-decoration:none; font-weight:bold; margin:16px 0;'>"
                    + "Vezi în aplicație</a>"
                    + "</div>";

            helper.setText(html, true);
            mailSender.send(message);
        } catch (Exception e) {
            throw new RuntimeException("Eroare la trimiterea emailului de notificare", e);
        }
    }
}
