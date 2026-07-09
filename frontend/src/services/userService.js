import api from "./api";

export async function searchUsers(query) {

    const response = await api.get(
        `/users/search?query=${query}`
    );

    return response.data.data;

}