package gba.leave.repository;

import gba.leave.constants.LeaveTypeCode;
import gba.leave.constants.LeaveTypeStatus;
import gba.leave.entity.Company;
import gba.leave.entity.LeaveType;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface LeaveTypeRepository extends JpaRepository<LeaveType, Integer>, JpaSpecificationExecutor<LeaveType>
{
    List<LeaveType> findByRequiresTrackingTrue();

    List<LeaveType> findByCompanyAndRequiresTracking(Company company, Boolean requiresTracking);
    
    LeaveType findByCode(LeaveTypeCode code);

    List<LeaveType> findByCompany(Company company);

    List<LeaveType> findByCompanyAndStatus(Company company, LeaveTypeStatus status);
}

