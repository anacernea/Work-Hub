package gba.leave.entity;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;

import javax.persistence.*;
import java.io.Serializable;

@Entity
@Table(name = "company_settings")
public class CompanySettings implements Serializable
{
    @Id
    @Column(name = "company_id")
    private Integer companyId;

    @JsonIgnoreProperties({"hibernateLazyInitializer", "handler"})
    @OneToOne(fetch = FetchType.LAZY)
    @MapsId
    @JoinColumn(name = "company_id")
    private Company company;

    @Column(name = "calendar_visible_for_everyone")
    private Boolean calendarVisibleForEveryone;

    @Column(name = "full_time_hours")
    private Integer fullTimeHours;

    @Column(name = "part_time_hours")
    private Integer partTimeHours;

    public Integer getCompanyId() {
        return companyId;
    }

    public void setCompanyId(Integer companyId) {
        this.companyId = companyId;
    }

    public Company getCompany() {
        return company;
    }

    public void setCompany(Company company) {
        this.company = company;
    }

    public Boolean getCalendarVisibleForEveryone() {
        return calendarVisibleForEveryone;
    }

    public void setCalendarVisibleForEveryone(Boolean calendarVisibleForEveryone) {
        this.calendarVisibleForEveryone = calendarVisibleForEveryone;
    }

    public Integer getFullTimeHours() {
        return fullTimeHours;
    }

    public void setFullTimeHours(Integer fullTimeHours) {
        this.fullTimeHours = fullTimeHours;
    }

    public Integer getPartTimeHours() {
        return partTimeHours;
    }

    public void setPartTimeHours(Integer partTimeHours) {
        this.partTimeHours = partTimeHours;
    }
}