import { useEffect, useState, useMemo, useRef } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { createPortal } from "react-dom";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { 
    getTauxByConversion, 
    addTauxService, 
    getDevisesService 
} from "./services/tauxService";
import { Plus, Search, X, Trash2, ArrowLeft, Check, ChevronsUpDown } from "lucide-react";

// --- COMPOSANTS UTILITAIRES ---

const ModalPortal = ({ children, onClose, title }) => {
    return createPortal(
        <div className="fixed inset-0 z-[10000] flex items-center justify-center bg-slate-950/20 backdrop-blur-[2px] p-4 animate-in fade-in duration-200">
            <div className="relative w-full max-w-lg bg-white rounded-xl shadow-xl border border-slate-200 overflow-hidden">
                <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100 bg-slate-50/50">
                    <h3 className="text-sm font-semibold text-slate-900 uppercase tracking-wider">{title}</h3>
                    <button onClick={onClose} className="text-slate-400 hover:text-slate-600 transition-colors">
                        <X className="w-5 h-5" />
                    </button>
                </div>
                <div className="p-6">{children}</div>
            </div>
        </div>,
        document.body
    );
};

const CustomCombobox = ({ value, onChange, options, placeholder = "Sélectionner..." }) => {
    const [isOpen, setIsOpen] = useState(false);
    const [searchTerm, setSearchTerm] = useState("");
    const dropdownRef = useRef(null);
    const buttonRef = useRef(null);

    useEffect(() => {
        const handleClickOutside = (event) => {
            if (dropdownRef.current && !dropdownRef.current.contains(event.target) && 
                buttonRef.current && !buttonRef.current.contains(event.target)) {
                setIsOpen(false);
            }
        };
        document.addEventListener("mousedown", handleClickOutside);
        return () => document.removeEventListener("mousedown", handleClickOutside);
    }, []);

    const filteredOptions = useMemo(() => {
        if (!searchTerm) return options;
        return options.filter(opt => 
            (opt.code || "").toLowerCase().includes(searchTerm.toLowerCase()) ||
            (opt.libelle || "").toLowerCase().includes(searchTerm.toLowerCase())
        );
    }, [options, searchTerm]);

    const selectedOption = options.find(opt => opt.id === value);

    return (
        <div className="relative w-full">
            <button
                ref={buttonRef}
                type="button"
                onClick={() => setIsOpen(!isOpen)}
                className="w-full flex items-center justify-between bg-slate-50 border border-slate-200 rounded-md px-3 py-2 text-sm font-semibold hover:bg-slate-100 transition-colors focus:outline-none focus:ring-2 focus:ring-slate-900 focus:ring-offset-2"
            >
                <span className={selectedOption ? "text-slate-900" : "text-slate-400"}>
                    {selectedOption 
                        ? `${selectedOption.code} - ${selectedOption.libelle}`
                        : placeholder
                    }
                </span>
                <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
            </button>

            {isOpen && (
                <div ref={dropdownRef} className="absolute z-[10002] w-full mt-1 bg-white border border-slate-200 rounded-md shadow-lg overflow-hidden">
                    <div className="p-2 border-b border-slate-100">
                        <div className="relative">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                            <input
                                type="text"
                                className="w-full pl-9 pr-3 py-2 text-sm border border-slate-200 rounded focus:outline-none"
                                placeholder="Rechercher..."
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                                onClick={(e) => e.stopPropagation()}
                            />
                        </div>
                    </div>
                    <div className="max-h-60 overflow-y-auto">
                        {filteredOptions.length === 0 ? (
                            <div className="px-3 py-6 text-center text-sm text-slate-400 italic">Aucun résultat</div>
                        ) : (
                            filteredOptions.map((option) => (
                                <button
                                    key={option.id}
                                    type="button"
                                    onClick={() => {
                                        onChange(option.id);
                                        setIsOpen(false);
                                        setSearchTerm("");
                                    }}
                                    className="w-full flex items-center gap-2 px-3 py-2 text-sm hover:bg-slate-50 text-left"
                                >
                                    <Check className={`h-4 w-4 ${value === option.id ? "opacity-100" : "opacity-0"}`} />
                                    <span className="font-bold">{option.code}</span>
                                    <span className="text-slate-500 text-xs">{option.libelle}</span>
                                </button>
                            ))
                        )}
                    </div>
                </div>
            )}
        </div>
    );
};

// --- COMPOSANT PRINCIPAL ---

export function Taux() {
    const { id } = useParams();
    const navigate = useNavigate();
    const [taux, setTaux] = useState([]);
    const [devisesListe, setDevisesListe] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showAddModal, setShowAddModal] = useState(false);
    const [search, setSearch] = useState("");
    const [formData, setFormData] = useState({ devise: "", valeur: "" });

    const loadInitialData = async () => {
        try {
            setLoading(true);
            const [tauxData, devisesData] = await Promise.all([
                getTauxByConversion(id),
                getDevisesService()
            ]);
            // On s'assure que taux est toujours un tableau
            setTaux(Array.isArray(tauxData) ? tauxData : []);
            setDevisesListe(devisesData || []);
        } catch (e) { 
            toast.error("Erreur de chargement: " + e.message); 
        } finally { 
            setLoading(false); 
        }
    };

    useEffect(() => { loadInitialData(); }, [id]);

    const handleAddTaux = async () => {
        
        if (!formData.devise) return toast.error("Sélectionnez une devise");
        if (!formData.valeur) return toast.error("Entrez un taux");
        
        try {
            const cleanValeur = formData.valeur.toString().replace(',', '.');
            
            const payload = {
                conversionId: parseInt(id),
                devise: formData.devise, 
                valeur: parseFloat(cleanValeur) 
            };
            
            await addTauxService(payload);
            toast.success("Taux ajouté avec succès");
            setShowAddModal(false);
            setFormData({ devise: "", valeur: "" });
            loadInitialData();
        } catch (e) { 
            toast.error(e.message); 
        }
    };

    const filteredTaux = useMemo(() => {
        return taux.filter(t => {
            const searchIn = (t.deviseCode || "").toString().toLowerCase();
            return searchIn.includes(search.toLowerCase());
        });
    }, [taux, search]);

    return (
        <div className="max-w-[1600px] mx-auto space-y-6 antialiased p-6">
            {/* Fil d'Ariane */}
            <div className="flex items-center gap-2 text-sm text-slate-500">
                <button onClick={() => navigate("/conversions")} className="hover:text-slate-900 flex items-center gap-1 transition-colors">
                    <ArrowLeft className="w-3 h-3" /> Conversions
                </button>
                <span>&rsaquo;</span>
                <span className="font-semibold text-slate-900">Détails #{id}</span>
            </div>

            {/* En-tête */}
            <div className="flex justify-between items-end">
                <h1 className="text-xl font-bold text-slate-900">Taux de change</h1>
                <Button onClick={() => setShowAddModal(true)} className="bg-slate-900 text-white hover:bg-slate-800">
                    <Plus className="w-4 h-4 mr-2" /> Ajouter un taux
                </Button>
            </div>

            {/* Barre de recherche locale */}
            <div className="bg-white border border-slate-200 p-2 rounded-lg shadow-sm">
                <div className="relative">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                    <input 
                        className="w-full pl-10 pr-4 py-2 text-sm outline-none bg-transparent" 
                        placeholder="Filtrer par devise..." 
                        value={search} 
                        onChange={(e) => setSearch(e.target.value)} 
                    />
                </div>
            </div>

            {/* Tableau des Taux */}
            <div className="bg-white border border-slate-200 rounded-lg overflow-hidden shadow-sm">
                <Table>
                    <TableHeader className="bg-slate-50/50 uppercase text-[10px] font-bold">
                        <TableRow>
                            <TableHead className="px-6 text-slate-500">Devise</TableHead>
                            <TableHead className="text-right text-slate-500">Taux Change</TableHead>
                            <TableHead className="text-right pr-6 text-slate-500">Action</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {loading ? (
                            <TableRow><TableCell colSpan={3} className="text-center py-10 text-slate-400 italic">Chargement des données...</TableCell></TableRow>
                        ) : filteredTaux.length === 0 ? (
                            <TableRow><TableCell colSpan={3} className="text-center py-10 text-slate-400">Aucun taux enregistré</TableCell></TableRow>
                        ) : (
                            filteredTaux.map((item) => (
                                <TableRow key={item.id} className="hover:bg-slate-50/50 transition-colors border-b">
                                    <TableCell className="px-6 font-bold text-slate-900">
                                        {item.deviseCode || "N/A"}
                                    </TableCell>
                                    <TableCell className="text-right font-mono font-medium">
                                        {/* Utilisation de Number() pour éviter NaN si valeurTaux est reçu en string */}
                                        {new Intl.NumberFormat('fr-FR', { 
                                            minimumFractionDigits: 2, 
                                            maximumFractionDigits: 6 
                                        }).format(Number(item.valeurTaux) || 0)}
                                    </TableCell>
                                    <TableCell className="text-right pr-6">
                                        <button className="text-slate-300 hover:text-red-500 transition-colors p-2 rounded-full hover:bg-red-50">
                                            <Trash2 className="w-4 h-4 ml-auto" />
                                        </button>
                                    </TableCell>
                                </TableRow>
                            ))
                        )}
                    </TableBody>
                </Table>
            </div>

            {/* Modal d'ajout */}
            {showAddModal && (
                <ModalPortal title="Nouveau Taux" onClose={() => setShowAddModal(false)}>
                    <div className="space-y-4">
                        <div className="flex flex-col gap-1.5">
                            <label className="text-[11px] font-bold text-slate-500 uppercase">Devise*</label>
                            <CustomCombobox 
                                value={formData.devise} 
                                onChange={(val) => setFormData({ ...formData, devise: val })} 
                                options={devisesListe} 
                            />
                        </div>
                        <div className="flex flex-col gap-1.5">
                            <label className="text-[11px] font-bold text-slate-500 uppercase">Valeur du Taux*</label>
                            <input 
                                type="text"
                                className="w-full bg-slate-50 border border-slate-200 rounded px-3 py-2 text-sm font-semibold outline-none focus:ring-2 focus:ring-slate-900/10 focus:border-slate-900 transition-all" 
                                value={formData.valeur} 
                                onChange={(e) => setFormData({ ...formData, valeur: e.target.value })} 
                                placeholder="Ex: 1,2345"
                            />
                        </div>
                        <div className="flex justify-end gap-2 pt-4 border-t mt-4">
                            <Button variant="ghost" onClick={() => setShowAddModal(false)}>Annuler</Button>
                            <Button className="bg-slate-900 text-white px-6 hover:bg-slate-800" onClick={handleAddTaux}>
                                Enregistrer
                            </Button>
                        </div>
                    </div>
                </ModalPortal>
            )}
        </div>
    );
}