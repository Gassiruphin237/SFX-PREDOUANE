import axios from "axios";

const API_BASE_URL = "http://localhost:3000/api"; 

const getAuthHeaders = () => ({
    headers: { Authorization: `Bearer ${localStorage.getItem("token")}` },
});

export const checkExchangeRate = async (date) => {
    try {
        const response = await axios.post(`${API_BASE_URL}/taux/check/${date}`,{}, getAuthHeaders());
        return response.data;
    } catch (error) {
        console.error("Détails erreur checkExchangeRate:", error.response?.data);
        throw new Error(error.response?.data?.message || "Erreur lors de la vérification du taux");
    }
};

/**
 * Récupère la liste des devises (Code, Libellé) pour le menu déroulant
 */
export const getDevisesService = async () => {
    try {
        const response = await axios.get(`${API_BASE_URL}/taux/devises`, getAuthHeaders());
        return response.data.data || [];
    } catch (error) {
        throw new Error("Erreur lors du chargement des devises");
    }
};

/**
 * Récupère les taux de change déjà enregistrés pour une conversion spécifique
 */
export const getTauxByConversion = async (conversionId) => {
    try {
        const response = await axios.get(`${API_BASE_URL}/taux/${conversionId}`, getAuthHeaders());
        // On renvoie response.data car le backend renvoie déjà le tableau directement
        return response.data || []; 
    } catch (error) {
        throw new Error("Erreur lors du chargement des taux");
    }
};


/**
 * Enregistre un nouveau taux de change
 */
export const addTauxService = async (tauxData) => {
    try {
        const response = await axios.post(`${API_BASE_URL}/taux`, tauxData, getAuthHeaders());
        return response.data;
    } catch (error) {
        throw new Error(error.response?.data?.message || "Erreur lors de l'ajout du taux");
    }
};