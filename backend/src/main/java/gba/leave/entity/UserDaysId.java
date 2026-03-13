package gba.leave.entity;

import java.io.Serializable;
import java.util.Objects;

//pt PK compus
public class UserDaysId implements Serializable {

    private Integer user;
    private Integer leaveType;
    private Integer year;

    public UserDaysId() {}

    public UserDaysId(Integer user, Integer leaveType,  Integer year) {
        this.user = user;
        this.leaveType = leaveType;
        this.year = year;
    }

    public Integer getLeaveType() {
        return leaveType;
    }

    public void setLeaveType(Integer leaveType) {
        this.leaveType = leaveType;
    }

    public Integer getUser() {
        return user;
    }

    public void setUser(Integer user) {
        this.user = user;
    }

    public Integer getYear() {
        return year;
    }

    public void setYear(Integer year) {
        this.year = year;
    }

    @Override
    public boolean equals(Object o) {
        if (this == o) return true;
        if (!(o instanceof UserDaysId)) return false;
        UserDaysId that = (UserDaysId) o;
        return Objects.equals(user, that.user) &&
                Objects.equals(leaveType, that.leaveType) && Objects.equals(year, that.year);
    }

    @Override
    public int hashCode() {
        return Objects.hash(user, leaveType, year);
    }
}
