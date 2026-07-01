package gba.leave.provider;

import gba.leave.entity.Team;
import gba.leave.entity.User;
import gba.leave.exceptions.BusinessException;
import gba.leave.repository.TeamRepository;
import gba.leave.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Optional;

@Component
public class TeamProvider
{
    @Autowired
    TeamRepository teamRepository;

    @Autowired
    UserRepository userRepository;

    public List<Team> getTeams()
    {
        Integer adminId = (Integer) SecurityContextHolder.getContext().getAuthentication().getDetails();
        User admin = userRepository.findById(adminId)
                .orElseThrow(() -> new BusinessException("Userul nu exista", "USER_NOT_FOUND"));
        return teamRepository.findByCompany(admin.getCompany());
    }

    public Team getTeamById(Integer teamId)
    {
        return teamRepository.findById(teamId)
                .orElseThrow(() -> new BusinessException("Echipa nu a fost gasita", "TEAM_NOT_FOUND"));
    }


    public Team addTeam(Team team)
    {
        Integer adminId = (Integer) SecurityContextHolder.getContext().getAuthentication().getDetails();
        User admin = userRepository.findById(adminId)
                .orElseThrow(() -> new BusinessException("Userul nu exista", "USER_NOT_FOUND"));
        team.setCompany(admin.getCompany());
        return teamRepository.save(team);
    }

    @Transactional
    public Team updateTeam(Integer teamId, Team team)
    {
        Optional<Team> teamOptional = teamRepository.findById(teamId);
        if (teamOptional.isPresent())
        {
            Team oldTeam = teamOptional.get();
            oldTeam.setName(team.getName());

            User newManager = team.getManager();
            oldTeam.setManager(newManager);
            Team savedTeam = teamRepository.save(oldTeam);

            if (newManager != null && newManager.getUserId() != null) {
                User manager = userRepository.findById(newManager.getUserId())
                        .orElseThrow(() -> new BusinessException("Userul nu exista", "USER_NOT_FOUND"));
                List<User> members = userRepository.findByTeam(savedTeam);
                members.forEach(m -> m.setApprover(manager));
                userRepository.saveAll(members);
            }

            return savedTeam;
        }
        else
        {
            throw new BusinessException("Echipa nu a fost gasita", "TEAM_NOT_FOUND");
        }
    }

    @Transactional
    public void deleteTeam(Integer teamId)
    {
        Team team = teamRepository.findById(teamId)
                .orElseThrow(() -> new BusinessException("Echipa nu a fost gasita", "TEAM_NOT_FOUND"));
        List<User> users = userRepository.findByTeam(team);
        users.forEach(u -> u.setTeam(null));
        userRepository.saveAll(users);
        teamRepository.deleteById(teamId);
    }
}
