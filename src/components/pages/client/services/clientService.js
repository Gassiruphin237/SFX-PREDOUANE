import axios from "axios";

const API_BASE_URL = "http://localhost:3000/api"; 

const getAuthHeaders = () => {
    const token = localStorage.getItem("token");
    return {
        headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
        },
    };
};

// --- FORMATEUR D'ERREURS CENTRALISÉ ---
const formatErrorMessage = (error) => {
    const rawMessage = error.response?.data?.message || error.response?.data?.error || error.error || "";
    
    if (rawMessage.includes("REFERENCE") && rawMessage.includes("DELETE")) {
        return "Suppression impossible : ce client est lié à des dossiers ou des régimes actifs.";
    }
    if (rawMessage.includes("FK_TRegimesClients")) {
        return "Action impossible : des régimes de déclaration sont encore rattachés à ce client.";
    }
    if (rawMessage.includes("duplicate") || rawMessage.includes("PRIMARY KEY")) {
        return "Cet identifiant ou ce nom existe déjà dans le système.";
    }
    if (rawMessage.includes("Network Error")) {
        return "Connexion au serveur perdue. Vérifiez votre réseau.";
    }
    return rawMessage.length > 150 ? "Une erreur technique est survenue sur le serveur." : rawMessage;
};

// --- SERVICES CLIENTS ---

export const getClients = async () => {
    try {
        const response = await axios.get(`${API_BASE_URL}/client`, getAuthHeaders());
        return response.data.data || [];
    } catch (error) {
        throw new Error(formatErrorMessage(error));
    }
};

export const getClientById = async (clientId) => {
    try {
        const response = await axios.get(`${API_BASE_URL}/client/${clientId}`, getAuthHeaders());
         return response.data.data || response.data;
    } catch (error) {
        throw new Error(formatErrorMessage(error));
    }
};

// --- SERVICES RÉGIMES ---

export const getRegimesService = async () => {
    try {
        const response = await axios.get(`${API_BASE_URL}/regimes`, getAuthHeaders());
        return response.data.data || [];
    } catch (error) {
        throw new Error(formatErrorMessage(error));
    }
};

/**
 * Récupère TOUTES les associations de la vue VRegimesClients
 */
export const getAllRegimeClientService = async () => {
    try {
        const response = await axios.get(`${API_BASE_URL}/regimes/all-clients`, getAuthHeaders());
        return response.data.data || [];
    } catch (error) {
        throw new Error(formatErrorMessage(error));
    }
};

export const getRegimesByClientId = async (clientId) => {
    try {
        const response = await axios.get(`${API_BASE_URL}/regimes/client/${clientId}`, getAuthHeaders());
        return response.data.data || [];
    } catch (error) {
        throw new Error(formatErrorMessage(error));
    }
};

// --- ACTIONS & MODIFICATIONS ---

export const createClientService = async (clientData) => {
    try {
        const response = await axios.post(`${API_BASE_URL}/client`, clientData, getAuthHeaders());
        return response.data; 
    } catch (error) {
        throw new Error(formatErrorMessage(error));
    }
};

export const deleteClientService = async (clientId) => {
    try {
        const response = await axios.delete(`${API_BASE_URL}/client/${clientId}`, getAuthHeaders());
        return response.data;
    } catch (error) {
        throw new Error(formatErrorMessage(error));
    }
};

export const updateClientService = async (clientId, updateData) => {
    try {
        const response = await axios.put(`${API_BASE_URL}/client/${clientId}`, updateData, getAuthHeaders());
        return response.data;
    } catch (error) {
        throw new Error(formatErrorMessage(error));
    }
};

export async function assignRegimeService(clientId, regimeId) {
    try {
        const response = await axios.post(`${API_BASE_URL}/client/assign-regime`, { clientId, regimeId }, getAuthHeaders());
        return response.data; 
    } catch (error) {
        throw new Error(error.response?.data?.error || "Erreur d'assignation");
    }
}

export const deleteRegimeClientService = async (regimeClientId) => {
    try {
        const response = await axios.delete(`${API_BASE_URL}/regimes/${regimeClientId}`, getAuthHeaders());
        return response.data;
    } catch (error) {
        throw new Error(formatErrorMessage(error));
    }
};