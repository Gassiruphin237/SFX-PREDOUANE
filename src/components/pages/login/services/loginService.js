import axios from "axios";
const API_BASE_URL = "http://localhost:3000/api"; 

export const LoginUser = async (username, code) => {
    try {
        const response = await axios.post(`${API_BASE_URL}/auth/login`, {
            nomUtilisateur: username,
            codeUtilisateur: code
        });
        return response.data; 
    } catch (error) {
        console.error("Erreur de connexion détaillée:", error);
        const backendMessage = error.response?.data?.message;
        const fallback = "Erreur lors de la connexion au serveur";

        throw new Error(backendMessage || fallback);
    }
};

export const logOut = async () => {
    try {
        const token = localStorage.getItem('token');
        const response = await axios.post(`${API_BASE_URL}/auth/logout`, {}, {
            headers: {
                Authorization: `Bearer ${token}` 
            }
        });

        return response.data;
    } catch (error) {
        console.error("Erreur lors de la déconnexion:", error);
        throw error.response?.data || error.message;
    }
}

export const getUserProfile = async (token) => {
    try {
        const response = await axios.get(`${API_BASE_URL}/auth/me`, {
            headers: {
                Authorization: `Bearer ${token}` 
            }
        });
        console.log(response)
        return response.data.data;
    } catch (error) {
        throw new Error("Impossible de récupérer le profil utilisateur");
    }
};
/**
 * Gère la soumission du formulaire provenant de React Hook Form
 * @param {Object} data - Objet contenant { username, code }
 */
export async function handleSubmitData(data) {
    const { username, code } = data; 
    return await LoginUser(username, code);
}