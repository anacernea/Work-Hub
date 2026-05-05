package gba.leave.entity;

import javax.persistence.*;
import java.io.Serializable;

@Entity
@Table(name = "leave_request_balance_usages")
public class LeaveRequestBalanceUsage implements Serializable
{
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "leave_request_balance_usage_id")
    private Integer leaveRequestBalanceUsageId;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "leave_request_id")
    private LeaveRequest leaveRequest;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_leave_balance_id")
    private UserLeaveBalance userLeaveBalance;

    @Column(name = "used_days")
    private Integer usedDays;

    public Integer getLeaveRequestBalanceUsageId() {
        return leaveRequestBalanceUsageId;
    }

    public void setLeaveRequestBalanceUsageId(Integer leaveRequestBalanceUsageId) {
        this.leaveRequestBalanceUsageId = leaveRequestBalanceUsageId;
    }

    public LeaveRequest getLeaveRequest() {
        return leaveRequest;
    }

    public void setLeaveRequest(LeaveRequest leaveRequest) {
        this.leaveRequest = leaveRequest;
    }

    public UserLeaveBalance getUserLeaveBalance() {
        return userLeaveBalance;
    }

    public void setUserLeaveBalance(UserLeaveBalance userLeaveBalance) {
        this.userLeaveBalance = userLeaveBalance;
    }

    public Integer getUsedDays() {
        return usedDays;
    }

    public void setUsedDays(Integer usedDays) {
        this.usedDays = usedDays;
    }
}
