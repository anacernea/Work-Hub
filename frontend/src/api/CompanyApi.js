import { apiGet, apiPost, apiPut } from "./httpClient";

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

export function updateManagerLeaveApprovalFlow(companyId, value) {
    return apiPut(`/updateManagerLeaveApprovalFlow/${companyId}/${value}`, null);
}
