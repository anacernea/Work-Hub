import { apiGet, apiPost, apiPut, apiDelete } from "./httpClient";

export function getCompanies() {
    return apiGet("/getCompanies");
}

export function addCompany(body) {
    return apiPost("/addCompany", body);
}

export function getCompanySettingsByCompanyId(companyId) {
    return apiGet(`/getCompanySettingsByCompanyId/${companyId}`);
}

export function updateCalendarVisibleForEveryone(companyId, value) {
    return apiPut(`/updateCalendarVisibleForEveryone/${companyId}/${value}`, null);
}

export function updateFullTimeHours(companyId, value) {
    return apiPut(`/updateFullTimeHours/${companyId}/${value}`, null);
}

export function updatePartTimeHours(companyId, value) {
    return apiPut(`/updatePartTimeHours/${companyId}/${value}`, null);
}

export function updateCompany(companyId, body) {
    return apiPut(`/updateCompany/${companyId}`, body);
}

// teams

export function getTeams() {
    return apiGet("/getTeams");
}

export function getTeamById(teamId) {
    return apiGet(`/getTeamById/${teamId}`);
}

export function addTeam(body) {
    return apiPost("/addTeam", body);
}

export function updateTeam(teamId, body) {
    return apiPut(`/updateTeam/${teamId}`, body);
}

export function deleteTeam(teamId) {
    return apiDelete(`/deleteTeam/${teamId}`);
}
