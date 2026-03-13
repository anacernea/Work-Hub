package gba.leave.entity;

import java.io.Serializable;
import java.time.LocalDate;
import java.util.Objects;

public class WorkLogId implements Serializable {

    private Integer user;
    private LocalDate date;

    public WorkLogId() {}

    public WorkLogId(Integer user, LocalDate date) {
        this.user = user;
        this.date = date;
    }

    public Integer getUser() {
        return user;
    }

    public void setUser(Integer user) {
        this.user = user;
    }

    public LocalDate getDate() {
        return date;
    }

    public void setDate(LocalDate date) {
        this.date = date;
    }

    @Override
    public boolean equals(Object o) {
        if (this == o) return true;
        if (!(o instanceof WorkLogId)) return false;
        WorkLogId that = (WorkLogId) o;
        return Objects.equals(user, that.user) &&
                Objects.equals(date, that.date) ;
    }

    @Override
    public int hashCode() {
        return Objects.hash(user, date);
    }
}
