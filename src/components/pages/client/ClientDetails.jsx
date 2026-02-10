import { useParams, useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge"; 
import {
    ArrowLeft, User, Calendar, ShieldCheck, FolderOpen,
    Trash2, AlertTriangle, X, Loader2,
    Activity, Globe, Package, ArrowRight, MoreVertical,
    FileText, Hash, Clock
} from "lucide-react";
import {
    DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { 
    deleteClientService, 
    getClientById, 
    getRegimesByClientId, 
    deleteRegimeClientService 
} from "./services/clientService";
import { toast } from "sonner";
import folderService from "../folders/services/folderServices";

// --- COMPOSANT MODALE UNIQUE (Structure harmonisée pour tout le projet) ---
const ModalPortal = ({ children, onClose, title }) => {
    return createPortal(
        <div className="fixed inset-0 z-[10000] flex items-center justify-center bg-slate-950/20 backdrop-blur-[2px] p-4 animate-in fade-in duration-200">
            <div className="relative w-full max-w-md bg-white rounded-xl shadow-xl border border-slate-200 overflow-hidden">
                <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100 bg-slate-50/50">
                    <h3 className="text-[11px] font-bold text-slate-900 uppercase tracking-widest">{title}</h3>
                    <button onClick={onClose} className="text-slate-400 hover:text-slate-600 transition-colors">
                        <X className="w-5 h-5" />
                    </button>
                </div>
                <div className="p-8">{children}</div>
            </div>
        </div>,
        document.body
    );
};

export function ClientDetails() {
    const { id } = useParams();
    const navigate = useNavigate();

    const [client, setClient] = useState(null);
    const [regimes, setRegimes] = useState([]);
    const [dossiers, setDossiers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [loadingDossiers, setLoadingDossiers] = useState(true);
    const [showDeleteClientModal, setShowDeleteClientModal] = useState(false);
    const [regimeToDelete, setRegimeToDelete] = useState(null);

    useEffect(() => {
        const fetchData = async () => {
            try {
                setLoading(true);
                const [clientData, regimesData] = await Promise.all([
                    getClientById(id),
                    getRegimesByClientId(id)
                ]);
                setClient(clientData);
                setRegimes(regimesData);
            } catch (err) {
                toast.error("Données introuvables");
                navigate("/constante/client");
            } finally {
                setLoading(false);
            }
        };

        const fetchClientFolders = async () => {
            try {
                setLoadingDossiers(true);
                const data = await folderService.getFolderByClientId(id);
                setDossiers(data || []);
            } catch (error) {
                setDossiers([]);
            } finally {
                setLoadingDossiers(false);
            }
        };

        if (id) {
            fetchData();
            fetchClientFolders();
        }
    }, [id, navigate]);

    // --- ACTIONS DE SUPPRESSION ---
    const handleConfirmDeleteClient = async () => {
        try {
            await deleteClientService(id);
            toast.success("Client supprimé avec succès");
            navigate("/constante/client");
        } catch (err) {
            toast.error(err.message || "Erreur lors de la suppression");
        }
    };

    const handleConfirmDeleteRegime = async () => {
        if (!regimeToDelete) return;
        try {
            await deleteRegimeClientService(regimeToDelete.ID_Regime_Client);
            toast.success("Régime détaché avec succès");
            setRegimes(prev => prev.filter(r => r.ID_Regime_Client !== regimeToDelete.ID_Regime_Client));
            setRegimeToDelete(null);
        } catch (err) {
            toast.error(err.message || "Erreur lors du détachement");
        }
    };

    if (loading) {
        return (
            <div className="h-[80vh] w-full flex flex-col items-center justify-center">
                <Loader2 className="w-8 h-8 text-slate-300 animate-spin mb-4" />
                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-[0.2em]">Chargement du profil...</p>
            </div>
        );
    }

    return (
        <div className="max-w-[1600px] mx-auto space-y-6 pb-12 antialiased text-left px-4 md:px-8">
            
            {/* --- BARRE D'OUTILS SUPÉRIEURE --- */}
            <div className="flex justify-between items-center py-2">
                <Button
                    variant="ghost"
                    onClick={() => navigate(-1)}
                    className="h-9 px-3 text-slate-500 hover:text-slate-900 hover:bg-white border border-transparent hover:border-slate-200 rounded-lg transition-all"
                >
                    <ArrowLeft className="w-4 h-4 mr-2" />
                    <span className="text-[11px] font-bold uppercase tracking-tight">Retour</span>
                </Button>

                <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                        <Button variant="outline" size="icon" className="h-9 w-9 rounded-lg bg-white border-slate-200 shadow-sm hover:bg-slate-50">
                            <MoreVertical className="w-4 h-4 text-slate-500" />
                        </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end" className="w-56 rounded-lg shadow-lg border-slate-200 p-1">
                        <DropdownMenuItem
                            className="text-red-600 focus:bg-red-50 focus:text-red-700 font-bold cursor-pointer rounded-md py-2"
                            onClick={() => setShowDeleteClientModal(true)}
                        >
                            <Trash2 className="w-4 h-4 mr-2" /> Supprimer le compte client
                        </DropdownMenuItem>
                    </DropdownMenuContent>
                </DropdownMenu>
            </div>

            {/* --- ENTÊTE CLIENT --- */}
            <div className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden">
                <div className="p-8 md:p-10 flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
                    <div className="flex items-center gap-6">
                        <div className="h-20 w-20 bg-slate-900 text-white rounded-xl flex items-center justify-center shadow-inner">
                            <User className="w-10 h-10 stroke-[1.5]" />
                        </div>
                        <div>
                            <div className="flex items-center gap-3 mb-1">
                                <h1 className="text-2xl font-bold text-slate-900 tracking-tight uppercase">
                                    {client?.["Nom Client"]}
                                </h1>
                                <Badge className="bg-emerald-50 text-emerald-700 border-emerald-100 rounded-md px-2 text-[10px] font-bold uppercase tracking-tighter">
                                    Compte Actif
                                </Badge>
                            </div>
                            <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
                                <div className="flex items-center gap-1.5 text-[11px] font-bold text-slate-400 uppercase tracking-widest">
                                    <Hash className="w-3.5 h-3.5" /> ID-{id}
                                </div>
                                <div className="flex items-center gap-1.5 text-xs font-medium text-slate-500">
                                    <Clock className="w-4 h-4 text-slate-300" />
                                    Inscrit le {client?.["Date Creation"] ? new Date(client["Date Creation"]).toLocaleDateString('fr-FR', { day: '2-digit', month: 'long', year: 'numeric' }) : "---"}
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* --- GRILLE DE CONTENU --- */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                
                {/* RÉGIMES DOUANIERS (Zone Principale) */}
                <div className="lg:col-span-8 space-y-4">
                    <div className="flex items-center justify-between px-1">
                        <h2 className="text-[11px] font-bold text-slate-900 uppercase tracking-[0.2em] flex items-center gap-2">
                            <ShieldCheck className="w-4 h-4 text-blue-600" />
                            Régimes de déclaration
                        </h2>
                    </div>

                    {regimes.length > 0 ? (
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            {regimes.map((r) => (
                                <div key={r.ID_Regime_Client} className="group bg-white border border-slate-200 rounded-xl p-6 hover:border-blue-200 hover:shadow-md transition-all duration-300">
                                    <div className="flex justify-between items-start mb-6">
                                        <div className="h-10 w-10 bg-slate-50 rounded-lg flex items-center justify-center border border-slate-100 text-slate-400 group-hover:text-blue-600 group-hover:bg-blue-50 transition-colors">
                                            <FileText className="w-5 h-5" />
                                        </div>
                                        <Button 
                                            variant="ghost" size="icon" 
                                            className="h-8 w-8 text-slate-300 hover:text-red-600 hover:bg-red-50 opacity-0 group-hover:opacity-100 transition-all rounded-lg"
                                            onClick={() => setRegimeToDelete(r)}
                                        >
                                            <X className="w-4 h-4" />
                                        </Button>
                                    </div>
                                    <div className="space-y-1 mb-6">
                                        <p className="text-[10px] font-bold text-slate-400 uppercase tracking-[0.15em]">Code Douane: {r.ID_Regime_Douanier}</p>
                                        <h3 className="font-bold text-slate-800 text-base leading-tight uppercase tracking-tight line-clamp-2">{r.Libelle_Regime_Declaration}</h3>
                                    </div>
                                    
                                    <div className="grid grid-cols-2 gap-3">
                                        <div className="bg-slate-50 border border-slate-100 rounded-lg p-3 text-center">
                                            <p className="text-[9px] font-bold text-slate-400 uppercase mb-1">Ratio DC</p>
                                            <p className="text-base font-black text-blue-600">{r.Ratio_DC}%</p>
                                        </div>
                                        <div className="bg-slate-50 border border-slate-100 rounded-lg p-3 text-center">
                                            <p className="text-[9px] font-bold text-slate-400 uppercase mb-1">Ratio TR</p>
                                            <p className="text-base font-black text-slate-800">{r.Ratio_TR}%</p>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    ) : (
                        <div className="h-48 flex flex-col items-center justify-center bg-slate-50 border border-dashed border-slate-200 rounded-xl">
                            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest italic">Aucun régime associé à ce client</p>
                        </div>
                    )}
                </div>

                {/* DOSSIERS RÉCENTS (Sidebar) */}
                <div className="lg:col-span-4 space-y-4">
                    <h2 className="text-[11px] font-bold text-slate-900 uppercase tracking-[0.2em] flex items-center gap-2 px-1">
                        <FolderOpen className="w-4 h-4 text-amber-500" />
                        Dossiers Récents
                    </h2>
                    
                    <div className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden flex flex-col min-h-[500px]">
                        <div className="divide-y divide-slate-100">
                            {loadingDossiers ? (
                                <div className="p-12 text-center">
                                    <Loader2 className="w-6 h-6 animate-spin mx-auto text-slate-200" />
                                </div>
                            ) : dossiers.length > 0 ? (
                                dossiers.map((d) => (
                                    <div key={d.ID_Dossier} className="p-5 hover:bg-slate-50 transition-colors cursor-pointer group">
                                        <div className="flex justify-between items-start mb-2">
                                            <span className="text-xs font-black text-slate-900 uppercase tracking-tight">
                                                {d.No_Dossier || "Sans Référence"}
                                            </span>
                                            <Badge variant="outline" className="text-[9px] font-bold border-slate-200 text-slate-500 bg-white rounded-md px-1.5 py-0">
                                                {d.Libelle_Type_Dossier}
                                            </Badge>
                                        </div>
                                        <p className="text-[11px] text-slate-500 line-clamp-1 font-medium italic mb-4">
                                            {d.Description_Dossier || "Aucune description fournie"}
                                        </p>
                                        <div className="flex items-center justify-between">
                                            <div className="flex items-center gap-4 text-[10px] font-bold text-slate-400">
                                                <span className="flex items-center gap-1"><Package className="w-3.5 h-3.5" /> {d.Nbre_Paquetage_Pesee || 0}</span>
                                                <span className="flex items-center gap-1 text-slate-600"><Activity className="w-3.5 h-3.5 text-blue-500" /> {d.Poids_Brut_Pesee || 0}kg</span>
                                            </div>
                                            <ArrowRight className="w-4 h-4 text-slate-300 group-hover:text-slate-900 group-hover:translate-x-1 transition-all" />
                                        </div>
                                    </div>
                                ))
                            ) : (
                                <div className="p-12 text-center">
                                    <p className="text-[10px] font-bold text-slate-300 uppercase tracking-widest italic">Vide</p>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </div>

            {/* --- MODALES DE SÉCURITÉ (Design Harmonisé) --- */}

            {/* Suppression Client */}
            {showDeleteClientModal && (
                <ModalPortal title="Confirmation de suppression" onClose={() => setShowDeleteClientModal(false)}>
                    <div className="text-center">
                        <div className="h-14 w-14 bg-red-50 text-red-600 rounded-xl flex items-center justify-center mx-auto mb-6 border border-red-100">
                            <AlertTriangle className="w-7 h-7" />
                        </div>
                        <h4 className="text-lg font-bold text-slate-900 mb-2">Supprimer définitivement ?</h4>
                        <p className="text-sm font-medium text-slate-500 mb-8 leading-relaxed">
                            Cette action supprimera toutes les données liées au client <br/>
                            <span className="font-bold text-slate-900 uppercase tracking-tight">"{client?.["Nom Client"]}"</span>. 
                            Cette opération est irréversible.
                        </p>
                        <div className="flex flex-col gap-2">
                            <Button className="w-full bg-red-600 hover:bg-red-700 text-white font-bold h-11 rounded-lg transition-colors" onClick={handleConfirmDeleteClient}>
                                Confirmer la suppression
                            </Button>
                            <Button variant="ghost" className="w-full font-bold text-slate-400 h-11 hover:bg-slate-50" onClick={() => setShowDeleteClientModal(false)}>
                                Annuler
                            </Button>
                        </div>
                    </div>
                </ModalPortal>
            )}

            {/* Détachement Régime */}
            {regimeToDelete && (
                <ModalPortal title="Détachement de régime" onClose={() => setRegimeToDelete(null)}>
                    <div className="text-center">
                        <div className="h-14 w-14 bg-slate-900 text-white rounded-xl flex items-center justify-center mx-auto mb-6">
                            <FileText className="w-7 h-7" />
                        </div>
                        <h4 className="text-lg font-bold text-slate-900 mb-2">Détacher ce régime ?</h4>
                        <p className="text-sm font-medium text-slate-500 mb-8 leading-relaxed">
                            Le régime <span className="font-bold text-slate-900 italic">"{regimeToDelete.Libelle_Regime_Declaration}"</span> ne sera plus associé à ce client.
                        </p>
                        <div className="flex flex-col gap-2">
                            <Button className="w-full bg-slate-900 hover:bg-slate-800 text-white font-bold h-11 rounded-lg transition-all" onClick={handleConfirmDeleteRegime}>
                                Détacher le régime
                            </Button>
                            <Button variant="ghost" className="w-full font-bold text-slate-400 h-11 hover:bg-slate-50" onClick={() => setRegimeToDelete(null)}>
                                Conserver
                            </Button>
                        </div>
                    </div>
                </ModalPortal>
            )}
        </div>
    );
}