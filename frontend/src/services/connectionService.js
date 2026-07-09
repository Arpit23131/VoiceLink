import api from "./api";

export async function sendConnectionRequest(username) {

    const response = await api.post(
        "/connections/request",
        {
            username
        }
    );

    return response.data;

}

export async function getRequests() {

    const response = await api.get(
        "/connections/requests"
    );

    return response.data.data;

}

export async function acceptRequest(requestId) {

    const response = await api.post(

        "/connections/accept",

        {
            requestId
        }

    );

    return response.data;

}

export async function rejectRequest(requestId) {

    const response = await api.post(

        "/connections/reject",

        {
            requestId
        }

    );

    return response.data;

}

export async function getConnections() {

    const response = await api.get(
        "/connections"
    );

    return response.data.data;

}