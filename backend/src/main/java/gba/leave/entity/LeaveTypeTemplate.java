package gba.leave.entity;

import javax.persistence.*;
import java.io.Serializable;

@Entity
@Table(name = "leave_types_templates")
public class LeaveTypeTemplate implements Serializable
{
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "leave_type_template_id")
    private Integer leaveTypeTemplateId;

    @Column(name = "name")
    private String name;

    @Column(name = "default_days")
    private Integer defaultDays;

    @Column(name = "requires_tracking")
    private Boolean requiresTracking;

    @Column(name = "allows_carryover")
    private Boolean allowsCarryover;

    @Column(name = "carryover_expiration_months")
    private Integer carryoverExpirationMonths;

    @Column(name = "allows_negative_balance")
    private Boolean allowsNegativeBalance;

    public Integer getLeaveTypeTemplateId() {
        return leaveTypeTemplateId;
    }

    public void setLeaveTypeTemplateId(Integer leaveTypeTemplateId) {
        this.leaveTypeTemplateId = leaveTypeTemplateId;
    }

    public String getName() {
        return name;
    }

    public void setName(String name) {
        this.name = name;
    }

    public Integer getDefaultDays() {
        return defaultDays;
    }

    public void setDefaultDays(Integer defaultDays) {
        this.defaultDays = defaultDays;
    }

    public Boolean getRequiresTracking() {
        return requiresTracking;
    }

    public void setRequiresTracking(Boolean requiresTracking) {
        this.requiresTracking = requiresTracking;
    }

    public Boolean getAllowsCarryover() {
        return allowsCarryover;
    }

    public void setAllowsCarryover(Boolean allowsCarryover) {
        this.allowsCarryover = allowsCarryover;
    }

    public Integer getCarryoverExpirationMonths() {
        return carryoverExpirationMonths;
    }

    public void setCarryoverExpirationMonths(Integer carryoverExpirationMonths) {
        this.carryoverExpirationMonths = carryoverExpirationMonths;
    }

    public Boolean getAllowsNegativeBalance() {
        return allowsNegativeBalance;
    }

    public void setAllowsNegativeBalance(Boolean allowsNegativeBalance) {
        this.allowsNegativeBalance = allowsNegativeBalance;
    }
}
