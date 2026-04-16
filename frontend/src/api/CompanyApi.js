import { apiGet, apiPost } from "./httpClient";

export function getCompanies() {
    return apiGet("/getCompanies");
}

export function addCompany(body) {
    return apiPost("/addCompany", body);
}
