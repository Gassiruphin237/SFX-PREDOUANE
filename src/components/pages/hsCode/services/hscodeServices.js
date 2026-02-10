import axios from "axios";

const API_BASE_URL = "http://localhost:3000/api"; 

const getAuthHeaders = () => {
    const token = localStorage.getItem("token");
    return {
        headers: {
            Authorization: `Bearer ${token}`,
        },
    };
};

export const getHsCodes = async () => {
    try {
        const response = await axios.get(`${API_BASE_URL}/hscodes`, getAuthHeaders());
        console.log(response)
        return response.data.data || [];
    } catch (error) {
        console.error("Erreur de récupération HS Codes :", error);
        throw new Error("Impossible de charger les HS Codes");
    }
};

export const createHsCodeService = async (hsCodeData) => {
    try {
        const response = await axios.post(
            `${API_BASE_URL}/hscodes`, 
            hsCodeData, 
            getAuthHeaders()
        );
        return response.data; 
    } catch (error) {
        console.error("Erreur création HS Code:", error);
        const backendMessage = error.response?.data?.message;
        throw new Error(backendMessage || "Erreur lors de la création du HS Code");
    }
};

export const deleteHsCodeService = async (id) => {
    try {
        const response = await axios.delete(
            `${API_BASE_URL}/hscodes/${id}`, 
            getAuthHeaders()
        );
        return response.data;
    } catch (error) {
        console.error("Erreur suppression HS Code:", error);
        const backendMessage = error.response?.data?.message;
        throw new Error(backendMessage || "Impossible de supprimer le HS Code");
    }
};

export const updateHsCodeService = async (id, updateData) => {
    try {
        const response = await axios.put(
            `${API_BASE_URL}/hscodes/${id}`, 
            updateData, 
            getAuthHeaders()
        );
        return response.data;
    } catch (error) {
        console.error("Erreur modification HS Code:", error);
        const backendMessage = error.response?.data?.message;
        throw new Error(backendMessage || "Erreur lors de la modification du HS Code");
    }
};

export const importHsCodesService = async (dataArray) => {
    try {
        const response = await axios.post(
            `${API_BASE_URL}/hscodes/bulk`, 
            { codes: dataArray }, 
            getAuthHeaders()
        );
        return response.data;
    } catch (error) {
        console.error("Erreur importation massive:", error);
        const backendMessage = error.response?.data?.message;
        throw new Error(backendMessage || "Erreur lors de l'importation du fichier");
    }
};
export async function handleCreateHsCode(data) {
    return await createHsCodeService(data);
}