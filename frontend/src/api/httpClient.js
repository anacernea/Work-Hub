const BASE_URL = "http://localhost:8080/GBALeave/api/v1";

async function request(method, path, body = null)
{
    const token = localStorage.getItem('token');
    const options = {
        method,
        headers: {
            "Content-Type": "application/json",
            ...(token && { "Authorization": `Bearer ${token}` }),
        },
        credentials: "include", //for session cookie
    };

    if (body !== null)
    {
        options.body = JSON.stringify(body);
    }

    const response = await fetch(`${BASE_URL}${path}`, options);

    if (response.status === 204) {
        return null; // for delete
    }

    if (!response.ok) {
        let errPayload = {};
        try { errPayload = await response.json(); }
        catch { errPayload.message = await response.text(); }
        const err = new Error(errPayload.message || "Eroare necunoscută");
        err.errorCode = errPayload.errorCode;
        throw err;
    }

    return response.json()
        .catch(() => response.text())
        .catch(() => null);

}

export function apiGet(path) {
    return request("GET", path);
}

export function apiPost(path, body) {
    return request("POST", path, body);
}

export function apiPut(path, body) {
    return request("PUT", path, body);
}

export function apiDelete(path) {
    return request("DELETE", path);
}
