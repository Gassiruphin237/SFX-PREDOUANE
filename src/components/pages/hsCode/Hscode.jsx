import { useState, useEffect } from "react";
import { createPortal } from "react-dom";
import { toast } from "sonner";
import { HsCodeList } from "./HscodeList"; 
import { createHsCodeService, getHsCodes } from "./services/hscodeServices";
import { Button } from "@/components/ui/button";
import { Plus, X } from "lucide-react";

const ModalPortal = ({ children, onClose }) => {
  return createPortal(
    <div className="fixed inset-0 z-[10000] flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
      <div className="relative w-full max-w-md bg-white rounded-xl shadow-2xl animate-in zoom-in duration-200">
        <button onClick={onClose} className="absolute right-4 top-4 p-1 text-gray-400 hover:text-gray-600 transition-colors">
          <X className="w-5 h-5" />
        </button>
        {children}
      </div>
    </div>,
    document.body
  );
};

function HsCode() {
  const [hsCodes, setHsCodes] = useState([]);
  const [formData, setFormData] = useState({ hsCode: "", libelleHsCode: "" });
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);

  const loadHsCodes = async () => {
    try {
      const response = await getHsCodes();
      const data = response?.data || response;
      setHsCodes(Array.isArray(data) ? data : []);
    } catch (err) {
      toast.error("Erreur lors du chargement des HS Codes");
    }
  };

  useEffect(() => { loadHsCodes(); }, []);

  const handleCreate = async () => {
    try {
      if (!formData.hsCode.trim() || !formData.libelleHsCode.trim()) {
        return toast.error("Veuillez remplir tous les champs !");
      }
      await createHsCodeService(formData);
      setFormData({ hsCode: "", libelleHsCode: "" }); 
      setIsCreateModalOpen(false);
      toast.success("HS Code créé avec succès !");
      loadHsCodes(); 
    } catch (error) {
      toast.error(error.message || "Erreur lors de la création");
    }
  };

  return (
    <div className="p-4 space-y-6">
      <div className="w-full flex items-center justify-between p-4 bg-white rounded-xl shadow-sm border">
        <h1 className="text-xl font-bold text-gray-800">Gestion des HS Codes</h1>
        <Button onClick={() => setIsCreateModalOpen(true)} className="bg-black text-white hover:bg-gray-800 flex gap-2">
          <Plus className="w-4 h-4" /> Ajouter un HS Code
        </Button>
      </div>

      {isCreateModalOpen && (
        <ModalPortal onClose={() => setIsCreateModalOpen(false)}>
          <div className="p-6">
            <h2 className="text-lg font-bold mb-2">Création du HS Code</h2>
            <p className="text-sm text-gray-500 mb-6">Saisissez les informations du nouveau code douanier.</p>
            <div className="space-y-4 mb-6">
              <div>
                <label className="text-sm font-medium mb-1 block">Code HS</label>
                <input name="hsCode" type="text" value={formData.hsCode} onChange={(e) => setFormData({...formData, hsCode: e.target.value})} className="border rounded-lg p-2.5 w-full outline-none focus:ring-2 focus:ring-blue-500 bg-gray-50" />
              </div>
              <div>
                <label className="text-sm font-medium mb-1 block">Libellé</label>
                <input name="libelleHsCode" type="text" value={formData.libelleHsCode} onChange={(e) => setFormData({...formData, libelleHsCode: e.target.value})} className="border rounded-lg p-2.5 w-full outline-none focus:ring-2 focus:ring-blue-500 bg-gray-50" />
              </div>
            </div>
            <div className="flex justify-end gap-3">
              <Button variant="outline" onClick={() => setIsCreateModalOpen(false)}>Annuler</Button>
              <Button onClick={handleCreate} className="bg-black text-white hover:bg-gray-800">Confirmer</Button>
            </div>
          </div>
        </ModalPortal>
      )}

      <HsCodeList hsCodes={hsCodes} loadHsCodes={loadHsCodes} />
    </div>
  );
}

export default HsCode;