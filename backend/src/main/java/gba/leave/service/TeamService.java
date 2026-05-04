package gba.leave.service;

import gba.leave.entity.Team;
import gba.leave.provider.TeamProvider;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Component;

import java.util.List;

@Component
public class TeamService
{
    @Autowired
    TeamProvider teamProvider;

    public List<Team> getTeams()
    {
        return teamProvider.getTeams();
    }

    public Team getTeamById(Integer teamId)
    {
        return teamProvider.getTeamById(teamId);
    }

    public Team addTeam(Team team)
    {
        return teamProvider.addTeam(team);
    }

    public Team updateTeam(Integer teamId, Team team)
    {
        return teamProvider.updateTeam(teamId, team);
    }

    public void deleteTeam(Integer teamId)
    {
        teamProvider.deleteTeam(teamId);
    }
}
