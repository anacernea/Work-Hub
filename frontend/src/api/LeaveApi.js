import {apiDelete, apiGet, apiPost, apiPut} from "./httpClient";

export function getLeaveTypes()
{
    return apiGet("/getLeaveTypes");
}

export function getLeaveTypesByRequiresTrackingTrue()
{
    return apiGet("/getLeaveTypesByRequiresTrackingTrue");
}

export function getFreeDays()
{
    return apiGet("/getFreeDays");
}

export function getLeaveRequestsByUserId(userId)
{
    return apiGet(`/getLeaveRequestsByUserId/${userId}`);
}

export function updateLeaveRequestStatus(leaveRequestId, status) {
    return apiPut(`/updateStatus/${leaveRequestId}/${status}`, null);
}

export function deleteLeaveRequest(leaveRequestId) {
    return apiDelete(`/deleteLeaveRequest/${leaveRequestId}`);
}

export function addLeaveRequest(body) {
    return apiPost(`/addLeaveRequest`, body);
}
