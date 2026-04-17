package gba.leave.repository;

import gba.leave.entity.LeaveTypeTemplate;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.stereotype.Repository;

@Repository
public interface LeaveTypeTemplateRepository extends JpaRepository<LeaveTypeTemplate, Integer>, JpaSpecificationExecutor<LeaveTypeTemplate>
{

}