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

    @Column(name = "calendar_visibility_scope")
    private String calendarVisibilityScope;

    @Column(name = "default_leave_approval_flow")
    private String defaultLeaveApprovalFlow;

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

    public String getCalendarVisibilityScope() {
        return calendarVisibilityScope;
    }

    public void setCalendarVisibilityScope(String calendarVisibilityScope) {
        this.calendarVisibilityScope = calendarVisibilityScope;
    }

    public String getDefaultLeaveApprovalFlow() {
        return defaultLeaveApprovalFlow;
    }

    public void setDefaultLeaveApprovalFlow(String defaultLeaveApprovalFlow) {
        this.defaultLeaveApprovalFlow = defaultLeaveApprovalFlow;
    }
}