import { useState, useEffect } from "react";
import { createPortal } from "react-dom";
import { createClientService, getClients } from "./services/clientService";
import { ClientList } from "./ClientList";
import { Button } from "@/components/ui/button";
import { Plus, X } from "lucide-react"; 
import { toast } from "sonner";
const ModalPortal = ({ children, onClose }) => {
  return createPortal(
    <div className="fixed inset-0 z-10000 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
      <div className="relative w-full max-w-md bg-white rounded-xl shadow-2xl animate-in zoom-in duration-200">
        <button 
          onClick={onClose}
          className="absolute right-4 top-4 p-1 text-gray-400 hover:text-gray-600 transition-colors"
        >
          <X className="w-5 h-5" />
        </button>
        {children}
      </div>
    </div>,
    document.body
  );
};

function Client() {
  const [clients, setClients] = useState([]);
  const [formData, setFormData] = useState({ nomClient: "" });
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);

  const loadClients = async () => {
    try {
      const response = await getClients();
      const data = response.data || response;
      setClients(data);
    } catch (err) {
      console.error("Erreur chargement:", err);
      toast.error("Erreur lors du chargement des clients");
    }
  };

  useEffect(() => {
    loadClients();
  }, []);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleCreate = async () => {
    try {
      if (!formData.nomClient.trim()) {
        return toast.error("Veuillez saisir le nom du client !!!");
      }
      
      await createClientService(formData);
      setFormData({ nomClient: "" }); 
      setIsCreateModalOpen(false); // On ferme la modal
      toast.success("Client créé avec succès !!!");
      await loadClients(); 
    } catch (error) {
      toast.error(error.message || "Erreur lors de la création");
    }
  };

  return (
    <div className="p-4 space-y-6">
      
      {/* --- NOUVEAU HEADER DE PAGE (SANS LE COMPOSANT HEADER QUI BUG) --- */}
      <div className="w-full flex items-center justify-between p-4 bg-white rounded-xl shadow-sm border">
        <h1 className="text-xl font-bold text-gray-800">Gestion des Clients</h1>
        <Button 
          onClick={() => setIsCreateModalOpen(true)}
          className="bg-black text-white hover:bg-gray-800 flex gap-2"
        >
          <Plus className="w-4 h-4" /> Ajouter un Client
        </Button>
      </div>

      {/* --- MODAL DE CRÉATION (PORTAL UNIQUE) --- */}
      {isCreateModalOpen && (
        <ModalPortal onClose={() => setIsCreateModalOpen(false)}>
          <div className="p-6">
            <h2 className="text-lg font-bold mb-2">Création du Client</h2>
            <p className="text-sm text-gray-500 mb-6">Ajoutez un nouveau client à votre base de données.</p>
            
            <div className="space-y-4 mb-6">
              <div>
                <label className="text-sm font-medium mb-1 block text-gray-700">Nom du Client</label>
                <input
                  name="nomClient"
                  type="text"
                  placeholder="Ex: SOCIETE NAVITRANS"
                  value={formData.nomClient}
                  onChange={handleChange}
                  className="border rounded-lg p-2.5 w-full outline-none focus:ring-2 focus:ring-blue-500 bg-gray-50"
                />
              </div>
            </div>

            <div className="flex justify-end gap-3">
              <Button variant="outline" onClick={() => setIsCreateModalOpen(false)}>
                Annuler
              </Button>
              <Button 
                onClick={handleCreate}
                className="bg-black text-white hover:bg-gray-800"
              >
                Confirmer la création
              </Button>
            </div>
          </div>
        </ModalPortal>
      )}

      {/* LISTE DES CLIENTS */}
      <ClientList clients={clients} loadClients={loadClients} />
    </div>
  );
}

export default Client;