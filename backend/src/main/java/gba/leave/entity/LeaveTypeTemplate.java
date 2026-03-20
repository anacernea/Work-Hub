package gba.leave.entity;

import gba.leave.constants.LeaveTypeCode;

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

    @Enumerated(EnumType.STRING)
    @Column(name = "code")
    private LeaveTypeCode code;

    @Column(name = "requires_tracking")
    private Boolean requiresTracking;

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
}