package gba.leave.entity;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import gba.leave.constants.LeaveTypeCode;

import javax.persistence.*;
import java.io.Serializable;

@Entity
@Table(name = "leave_types")
public class LeaveType implements Serializable
{

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "leave_type_id")
    private Integer leaveTypeId;

    @Column(name = "name")
    private String name;

    @Column(name = "default_days")
    private Integer defaultDays;

    @Enumerated(EnumType.STRING)
    @Column(name = "code", unique = true)
    private LeaveTypeCode code;

    @Column(name = "requires_tracking", nullable = false)
    private Boolean requiresTracking;

    @JsonIgnoreProperties({"hibernateLazyInitializer", "handler"})
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "company_id")
    private Company company;

    @JsonIgnoreProperties({"hibernateLazyInitializer", "handler"})
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "leave_type_template_id")
    private LeaveTypeTemplate leaveTypeTemplate;

    public String getName() {
        return name;
    }

    public void setName(String name) {
        this.name = name;
    }

    public Integer getLeaveTypeId() {
        return leaveTypeId;
    }

    public void setLeaveTypeId(Integer leaveTypeId) {
        this.leaveTypeId = leaveTypeId;
    }

    public Integer getDefaultDays() {
        return defaultDays;
    }

    public void setDefaultDays(Integer defaultDays) {
        this.defaultDays = defaultDays;
    }

    public LeaveTypeCode getCode() {
        return code;
    }

    public void setCode(LeaveTypeCode code) {
        this.code = code;
    }

    public Boolean getRequiresTracking() {
        return requiresTracking;
    }

    public void setRequiresTracking(Boolean requiresTracking) {
        this.requiresTracking = requiresTracking;
    }

    public Company getCompany() {
        return company;
    }

    public void setCompany(Company company) {
        this.company = company;
    }

    public LeaveTypeTemplate getLeaveTypeTemplate() {
        return leaveTypeTemplate;
    }

    public void setLeaveTypeTemplate(LeaveTypeTemplate leaveTypeTemplate) {
        this.leaveTypeTemplate = leaveTypeTemplate;
    }
}