import {apiDelete, apiGet, apiPost, apiPut} from "./httpClient";

export function getLeaveTypes()
{
    return apiGet("/getLeaveTypes");
}

export function getActiveLeaveTypes()
{
    return apiGet("/getActiveLeaveTypes");
}

export function getLeaveTypesByRequiresTrackingTrue()
{
    return apiGet("/getLeaveTypesByRequiresTrackingTrue");
}

export function getUserLeaveBalancesByUserId(userId)
{
    return apiGet(`/getUserLeaveBalancesByUserId/${userId}`);
}

export function getUserLeaveBalances()
{
    return apiGet('/getUserLeaveBalances');
}

export function updateUserLeaveBalance(userLeaveBalanceId, grantedDays, validUntil)
{
    return apiPut(`/updateUserLeaveBalance/${userLeaveBalanceId}`, { grantedDays, validUntil });
}

export function getFreeDays()
{
    return apiGet("/getFreeDays");
}

export function getLeaveRequestsByUserId(userId)
{
    return apiGet(`/getLeaveRequestsByUserId/${userId}`);
}

export function getLeaveRequestsByCompanyId(companyId)
{
    return apiGet(`/getLeaveRequestsByCompanyId/${companyId}`);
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

export function getLeaveRequestsByApproverId(approverId) {
    return apiGet(`/getLeaveRequestsByApproverId/${approverId}`);
}

export function updateLeaveRequest(leaveRequestId, body) {
    return apiPut(`/updateLeaveRequest/${leaveRequestId}`, body);
}

export function adminUpdateLeaveRequest(leaveRequestId, body) {
    return apiPut(`/adminUpdateLeaveRequest/${leaveRequestId}`, body);
}

export function updateApprovedLeaveRequest(leaveRequestId, endDate) {
    return apiPut(`/updateApprovedLeaveRequest/${leaveRequestId}`, endDate);
}

export function addLeaveType(body) {
    return apiPost(`/addLeaveType`, body);
}

export function updateLeaveType(leaveTypeId, body) {
    return apiPut(`/updateLeaveType/${leaveTypeId}`, body);
}

export function addFreeDay(body) {
    return apiPost(`/addFreeDay`, body);
}

export function updateFreeDay(freeDayId, body) {
    return apiPut(`/updateFreeDay/${freeDayId}`, body);
}

export function deleteFreeDay(freeDayId) {
    return apiDelete(`/deleteFreeDay/${freeDayId}`);
}
