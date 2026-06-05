import {apiDelete, apiGet, apiPost, apiPut} from "./httpClient";

export function getUsers()
{
    return apiGet("/getUsers");
}

export function getActiveUsers()
{
    return apiGet("/getActiveUsers");
}

export function getWorkLogsByMonth(month)
{
    return apiGet(`/getWorkLogsByMonth/${month}`);
}

export function getStatusByMonthAndUser(month, userId)
{
    return apiGet(`/getStatusByMonthAndUser/${month}/${userId}`);
}

export function updateStatusForMonthForUser(month, userId, status)
{
    return apiPut(`/updateStatusForMonthForUser/${month}/${userId}/${status}`);
}

export function addUser(body) {
    return apiPost(`/addUser`, body);
}

export function updateUser(userId, body)
{
    return apiPut(`/updateUser/${userId}`, body);
}

export function deleteUser(userId)
{
    return apiDelete(`/deleteUser/${userId}`);
}

export function getUserStatusOptions()
{
    return apiGet('/getUserStatusOptions');
}

export function getUsersByTeam()
{
    return apiGet('/getUsersByTeam');
}


