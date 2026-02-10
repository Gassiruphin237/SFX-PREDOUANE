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

export const getConversions = async () => {
    try {
        const response = await axios.get(`${API_BASE_URL}/conversions`, getAuthHeaders());
        return response.data.data || [];
    } catch (error) {
        console.error("Erreur de récupération :", error);
        throw new Error("Impossible de charger les conversions");
    }
};

export const createConversionService = async (conversionData) => {
    try {
        const response = await axios.post(
            `${API_BASE_URL}/conversions`, 
            conversionData, 
            getAuthHeaders()
        );
        return response.data; 
    } catch (error) {
        const backendMessage = error.response?.data?.message;
        throw new Error(backendMessage || "Erreur lors de la création");
    }
};