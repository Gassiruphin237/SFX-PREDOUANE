import axios from 'axios';

const API_URL = 'http://localhost:3000/api/folder';
const HSCODE_URL = 'http://localhost:3000/api/hscodes';

// --- CONFIGURATION AUTHENTIFICATION ---
const getAuthConfig = () => {
    const token = localStorage.getItem('token');
    return {
        headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
        }
    };
};

export const getHsCodes = async () => {
    try {
        const response = await axios.get(`${HSCODE_URL}`, getAuthConfig());
        return response.data.data || [];
    } catch (error) {
        console.error("Erreur de récupération HS Codes :", error);
        throw new Error("Impossible de charger les HS Codes");
    }
};

export const importHsCodesService = async (dataArray) => {
    try {
        const response = await axios.post(
            `${HSCODE_URL}/bulk`, 
            { codes: dataArray }, 
            getAuthConfig()
        );
        return response.data;
    } catch (error) {
        console.error("Erreur importation massive HS Codes:", error);
        throw error.response?.data || error.message;
    }
};
export const generateNoteDetailService = async (idDossier, dateDeclaration) => {
    try {
        const response = await axios.post(
            `${API_URL}/${idDossier}/generate-note`, 
            { dateDeclaration }, 
            getAuthConfig()
        );
        return response.data;
    } catch (error) {
        console.log(error)
        throw new Error(error.response?.data?.message || "Erreur de génération");
    }
};

// --- FOLDER SERVICE ---
const folderService = {
    // 1. Récupérer tous les dossiers
    getAllFolders: async () => {
        try {
            const response = await axios.get(`${API_URL}/`, getAuthConfig());
            return response.data;
        } catch (error) {
            console.error("Erreur lors de la récupération des dossiers:", error);
            throw error.response?.data || error.message;
        }
    },

    // 2. Options pour les formulaires (Clients et Types)
    getFormOptions: async () => {
        try {
            const [clients, etapes] = await Promise.all([
                axios.get('http://localhost:3000/api/client/', getAuthConfig()),
                axios.get(`${API_URL}/types`, getAuthConfig()),
            ]);
            
            return {
                clients: clients.data.data,
                etapes: etapes.data.data
            };
        } catch (error) {
            console.error("Erreur options formulaire:", error);
            throw error;
        }
    },

    // 3. Récupérer un dossier par son ID
    getFolderById: async (id) => {
        try {
            const response = await axios.get(`${API_URL}/${id}`, getAuthConfig());
            return response.data;
        } catch (error) {
            console.error(`Erreur lors de la récupération du dossier ${id}:`, error);
            throw error.response?.data || error.message;
        }
    },

    // 4. Récupérer les dossiers d'un client spécifique
    getFolderByClientId: async (id) => {
        try {
            const response = await axios.get(`${API_URL}/client/${id}`, getAuthConfig());
            return response.data.data || [];
        } catch (error) {
            console.error(`Erreur lors de la récupération des dossiers du client ${id}:`, error);
            throw error.response?.data || error.message;
        }
    },
    
    // 5. Créer un nouveau dossier
    createFolder: async (folderData) => {
        try {
            const response = await axios.post(`${API_URL}/`, folderData, getAuthConfig());
            return response.data;
        } catch (error) {
            console.error("Erreur lors de la création du dossier:", error);
            throw error.response?.data || error.message;
        }
    },

    // 6. Mettre à jour un dossier
    updateFolder: async (id, folderData) => {
        try {
            const response = await axios.put(`${API_URL}/${id}`, folderData, getAuthConfig());
            return response.data;
        } catch (error) {
            console.error("Erreur lors de la mise à jour:", error);
            throw error.response?.data || error.message;
        }
    },
    
    /**
     * Vérifie quels codes parmis une liste n'existent pas encore en base
     */
    verifyHsCodesExistence: async (codesFromExcel) => {
        try {
            const existingCodesData = await getHsCodes(); 
            // On s'assure de comparer des strings propres
            const existingCodeStrings = existingCodesData.map(item => item.HS_Code?.toString().trim());

            // On filtre les codes de l'excel qui ne sont pas dans le tableau existant
            const missing = codesFromExcel.filter(code => 
                code && !existingCodeStrings.includes(code.toString().trim())
            );

            // On retire les doublons de la liste des manquants
            const uniqueMissing = [...new Set(missing)];

            return { missing: uniqueMissing }; 
        } catch (error) {
            console.error("Erreur lors de la vérification des HS Codes:", error);
            throw error;
        }
    },

    /**
     * Crée les codes manquants en utilisant le service bulk
     */
    createMultipleHsCodes: async (missingHsCodesArray) => {
    try {
        const formattedData = missingHsCodesArray.map(item => ({
            hsCode: item.code.toString().trim(),
            libelleHsCode: item.libelle 
        }));

        return await importHsCodesService(formattedData);
    } catch (error) {
        console.error("Erreur création multiple HS Codes:", error);
        throw error;
    }
},

    /**
     * 7. Importe les lignes de colisage pour un dossier spécifique
     */
    importColisages: async (folderId, colisageData) => {
        try {
            const response = await axios.post(
                `${API_URL}/${folderId}/colisage`, 
                { colisages: colisageData }, 
                getAuthConfig()
            );
            return response.data;
        } catch (error) {
            console.error("Erreur service importColisages:", error);
            throw error.response?.data || error.message;
        }
    },

    /**
     * 8. Récupérer le colisage d'un dossier
     */
    getColisages: async (id) => {
        try {
            const response = await axios.get(`${API_URL}/${id}/colisage`, getAuthConfig());
            return response.data.data; 
        } catch (error) {
            console.error("Erreur lors de la récupération du colisage:", error);
            throw error.response?.data || error.message;
        }
    }
};

export const getFoldersByClientId = folderService.getFolderByClientId;
export default folderService;