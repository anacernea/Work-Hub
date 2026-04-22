package gba.leave.entity;

import com.fasterxml.jackson.annotation.JsonFormat;
import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import gba.leave.constants.UserLeaveBalanceType;

import javax.persistence.*;
import java.io.Serializable;
import java.time.LocalDate;
import java.time.LocalDateTime;

@Entity
@Table(name = "user_leave_balances")
public class UserLeaveBalance implements Serializable
{
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "user_leave_balance_id")
    private Integer userLeaveBalanceId;

    @JsonIgnoreProperties({"hibernateLazyInitializer", "handler"})
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id")
    private User user;

    @JsonIgnoreProperties({"hibernateLazyInitializer", "handler"})
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "leave_type_id")
    private LeaveType leaveType;

    @Column(name = "source_year")
    private Integer sourceYear;

    @Enumerated(EnumType.STRING)
    @Column(name = "type")
    private UserLeaveBalanceType type;

    @Column(name = "granted_days")
    private Integer grantedDays;

    @Column(name = "used_days")
    private Integer usedDays;

    @Column(name = "valid_from")
    @JsonFormat(pattern = "yyyy-MM-dd")
    private LocalDate validFrom;

    @Column(name = "valid_until")
    @JsonFormat(pattern = "yyyy-MM-dd")
    private LocalDate validUntil;

    @Column(name = "created_at", updatable = false)
    @JsonFormat(pattern = "yyyy-MM-dd'T'HH:mm:ss")
    private LocalDateTime createdAt = LocalDateTime.now();

    public Integer getUserLeaveBalanceId() {
        return userLeaveBalanceId;
    }

    public void setUserLeaveBalanceId(Integer userLeaveBalanceId) {
        this.userLeaveBalanceId = userLeaveBalanceId;
    }

    public User getUser() {
        return user;
    }

    public void setUser(User user) {
        this.user = user;
    }

    public LeaveType getLeaveType() {
        return leaveType;
    }

    public void setLeaveType(LeaveType leaveType) {
        this.leaveType = leaveType;
    }

    public Integer getSourceYear() {
        return sourceYear;
    }

    public void setSourceYear(Integer sourceYear) {
        this.sourceYear = sourceYear;
    }

    public UserLeaveBalanceType getType() {
        return type;
    }

    public void setType(UserLeaveBalanceType type) {
        this.type = type;
    }

    public Integer getGrantedDays() {
        return grantedDays;
    }

    public void setGrantedDays(Integer grantedDays) {
        this.grantedDays = grantedDays;
    }

    public Integer getUsedDays() {
        return usedDays;
    }

    public void setUsedDays(Integer usedDays) {
        this.usedDays = usedDays;
    }

    public LocalDate getValidFrom() {
        return validFrom;
    }

    public void setValidFrom(LocalDate validFrom) {
        this.validFrom = validFrom;
    }

    public LocalDate getValidUntil() {
        return validUntil;
    }

    public void setValidUntil(LocalDate validUntil) {
        this.validUntil = validUntil;
    }

    public LocalDateTime getCreatedAt() {
        return createdAt;
    }

    public void setCreatedAt(LocalDateTime createdAt) {
        this.createdAt = createdAt;
    }
}
