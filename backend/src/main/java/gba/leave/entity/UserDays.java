package gba.leave.entity;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;

import javax.persistence.Column;

import javax.persistence.*;
import java.io.Serializable;

@Entity
@Table(name = "GBA_USER_DAYS")
@IdClass(UserDaysId.class)
public class UserDays implements Serializable
{
    @Id
    @JsonIgnoreProperties({"hibernateLazyInitializer", "handler"})
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id", nullable = false)
    private User user;

    @Id
    @JsonIgnoreProperties({"hibernateLazyInitializer", "handler"})
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "leave_type_id", nullable = false)
    private LeaveType leaveType;

    @Id
    @Column(name = "year",  nullable = false)
    private Integer year;

    @Column(name = "past_days")
    private Integer pastDays;

    @Column(name = "current_days")
    private Integer currentDays;

    @Column(name = "used_days")
    private Integer usedDays;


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

    public Integer getYear() {
        return year;
    }

    public void setYear(Integer year) {
        this.year = year;
    }

    public Integer getUsedDays() {
        return usedDays;
    }

    public void setUsedDays(Integer usedDays) {
        this.usedDays = usedDays;
    }

    public Integer getPastDays() {
        return pastDays;
    }

    public void setPastDays(Integer pastDays) {
        this.pastDays = pastDays;
    }

    public Integer getCurrentDays() {
        return currentDays;
    }

    public void setCurrentDays(Integer currentDays) {
        this.currentDays = currentDays;
    }
}
