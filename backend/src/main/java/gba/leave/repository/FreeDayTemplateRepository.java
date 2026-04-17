package gba.leave.repository;

import gba.leave.entity.FreeDayTemplate;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.stereotype.Repository;

@Repository
public interface FreeDayTemplateRepository extends JpaRepository<FreeDayTemplate, Integer>, JpaSpecificationExecutor<FreeDayTemplate>
{

}