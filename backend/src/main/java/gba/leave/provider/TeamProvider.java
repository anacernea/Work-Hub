package gba.leave.provider;

import gba.leave.entity.Team;
import gba.leave.entity.User;
import gba.leave.exceptions.BusinessException;
import gba.leave.repository.TeamRepository;
import gba.leave.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Component;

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
        String adminEmail = SecurityContextHolder.getContext().getAuthentication().getName();
        User admin = userRepository.findByEmail(adminEmail)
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
        String adminEmail = SecurityContextHolder.getContext().getAuthentication().getName();
        User admin = userRepository.findByEmail(adminEmail)
                .orElseThrow(() -> new BusinessException("Userul nu exista", "USER_NOT_FOUND"));
        team.setCompany(admin.getCompany());
        return teamRepository.save(team);
    }

    public Team updateTeam(Integer teamId, Team team)
    {
        Optional<Team> teamOptional = teamRepository.findById(teamId);
        if (teamOptional.isPresent())
        {
            Team oldTeam = teamOptional.get();
            oldTeam.setName(team.getName());
            oldTeam.setManager(team.getManager());
            return teamRepository.save(oldTeam);
        }
        else
        {
            throw new BusinessException("Echipa nu a fost gasita", "TEAM_NOT_FOUND");
        }
    }

    public void deleteTeam(Integer teamId)
    {
        teamRepository.deleteById(teamId);
    }
}
