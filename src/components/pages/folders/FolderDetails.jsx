import { useParams, useNavigate } from "react-router-dom";
import { useEffect, useState, useMemo } from "react";
import { createPortal } from "react-dom";
import * as XLSX from "xlsx";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
    ArrowLeft, Anchor, Truck, Clock,
    Download, Upload, Loader2, FileText, X, AlertTriangle,
    ChevronRight, ChevronLeft, PackageSearch, Search
} from "lucide-react";
import {
    Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from "@/components/ui/table";

import folderService from "./services/folderServices";
import { checkExchangeRate } from "../conversion/services/tauxService";
import {generateNoteDetailService} from"./services/folderServices";
import { UpdateFolderModal } from "./UpdateFolderModal";
import { toast } from "sonner";

// --- COMPOSANT TIMELINE ITEM ---
const TimelineItem = ({ label, date }) => (
    <div className="relative pb-6 last:pb-0">
        <div className="absolute -left-[25px] mt-1.5 h-2 w-2 rounded-full bg-slate-900 ring-4 ring-white" />
        <p className="text-[9px] font-bold text-slate-400 uppercase tracking-widest mb-1">{label}</p>
        <p className="text-[11px] font-black text-slate-900 uppercase">
            {date ? new Date(date).toLocaleDateString('fr-FR') : "En attente"}
        </p>
    </div>
);

// --- PORTAL MODAL ---
const ModalPortal = ({ children, onClose, title }) => {
    return createPortal(
        <div className="fixed inset-0 z-[10000] flex items-center justify-center bg-slate-950/20 backdrop-blur-[2px] p-4 animate-in fade-in duration-200">
            <div className="relative w-full max-w-4xl bg-white rounded-xl shadow-xl border border-slate-200 overflow-hidden">
                <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100 bg-slate-50/50">
                    <h3 className="text-sm font-semibold text-slate-900 uppercase tracking-wider">{title}</h3>
                    <button onClick={onClose} className="text-slate-400 hover:text-slate-600 transition-colors">
                        <X className="w-5 h-5" />
                    </button>
                </div>
                <div className="p-6 max-h-[80vh] overflow-y-auto">{children}</div>
            </div>
        </div>,
        document.body
    );
};

export function FolderDetails() {
    const { id } = useParams();
    const navigate = useNavigate();

    // États de base
    const [activeTab, setActiveTab] = useState("colisage");
    const [dossier, setDossier] = useState(null);
    const [loading, setLoading] = useState(true);
    const [isUpdateModalOpen, setIsUpdateModalOpen] = useState(false);
    const [colisages, setColisages] = useState([]);
    const [showNoteModal, setShowNoteModal] = useState(false);
    const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]); // Date du jour par défaut
    const [verifyingRate, setVerifyingRate] = useState(false);
    // États Importation & Aperçu
    const [previewData, setPreviewData] = useState([]);
    const [showPreviewModal, setShowPreviewModal] = useState(false);
    const [importing, setImporting] = useState(false);
    const [importErrors, setImportErrors] = useState([]);

    // États HS Codes Manquants
    const [showHsModal, setShowHsModal] = useState(false);
    const [missingHsCodes, setMissingHsCodes] = useState([]); // [{ code, libelle }]

    // États Pagination & Recherche
    const [searchQuery, setSearchQuery] = useState("");
    const [currentPage, setCurrentPage] = useState(1);
    const itemsPerPage = 10;

    const handleGenerateNote = async () => {
    if (!selectedDate) return toast.error("Choisis une date !");

    setVerifyingRate(true);

    try {
        // Check 
        const check = await checkExchangeRate(selectedDate);
        
        if (!check.exists) {
            return toast.error(`Aucun taux de change trouvé pour le ${new Date(selectedDate).toLocaleDateString()}. Veuillez l'enregistrer d'abord.`);
        }

        // Procédure Stockée) 
        toast.loading("Calcul des ajustements et génération en cours...", { id: "gen-loading" });
        
        const result = await generateNoteDetailService(id, selectedDate);

        if (result.success) {
            toast.dismiss("gen-loading");
            toast.success("Note de détails générée et dossier clôturé !");
            setShowNoteModal(false);
            window.location.reload()
        }

    } catch (error) {
        toast.dismiss("gen-loading");
        toast.error(error.message, { duration: 6000 });
    } finally {
        setVerifyingRate(false);
    }
};

    const fetchFolderData = async () => {
        try {
            setLoading(true);
            const [folderRes, colisageRes] = await Promise.all([
                folderService.getFolderById(id),
                folderService.getColisages(id)
            ]);
            const folderData = folderRes.data?.[0] || folderRes.data || folderRes;
            setDossier(folderData);
            setColisages(colisageRes.data || colisageRes);
        } catch (err) {
            toast.error("Erreur de chargement des données");
            navigate("/dossiers");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        if (id) fetchFolderData();
    }, [id]);

    // Filtrage et Pagination
    const filteredColisages = useMemo(() => {
        return (colisages || []).filter(item =>
            item.No_Commande?.toLowerCase().includes(searchQuery.toLowerCase()) ||
            item.Nom_Fournisseur?.toLowerCase().includes(searchQuery.toLowerCase()) ||
            item.HS_Code?.toLowerCase().includes(searchQuery.toLowerCase())
        );
    }, [colisages, searchQuery]);

    const totalPages = Math.ceil(filteredColisages.length / itemsPerPage);
    const paginatedColisages = useMemo(() => {
        const start = (currentPage - 1) * itemsPerPage;
        return filteredColisages.slice(start, start + itemsPerPage);
    }, [filteredColisages, currentPage]);

    // Lecture Excel
    const handleImportExcel = (e) => {
        const file = e.target.files[0];
        if (!file) return;

        const reader = new FileReader();
        reader.onload = async (evt) => {
            try {
                const data = new Uint8Array(evt.target.result);
                const wb = XLSX.read(data, { type: "array" });
                const ws = wb.Sheets[wb.SheetNames[0]];
                const rawData = XLSX.utils.sheet_to_json(ws);

                const fixNum = (val) => {
                    if (val === undefined || val === null) return 0;
                    const n = parseFloat(val.toString().replace(/[^\d.,-]/g, '').replace(',', '.'));
                    return isNaN(n) ? 0 : n;
                };

                const formattedData = rawData.map((row) => ({
                    hsCode: row.HS_Code?.toString().trim() || "0",
                    description: row.Descr?.toString() || "",
                    numCommande: (row.Command_No || row.Invoice_No)?.toString().trim() || "N/A",
                    fournisseur: row.Supplier_Name?.toString() || "N/A",
                    numFacture: row.Invoice_No?.toString().trim() || "",
                    itemNo: row.Item_No?.toString() || "",
                    devise: row.Currency?.toString() || "EUR",
                    quantite: fixNum(row.Qty),
                    prixUnitaire: fixNum(row.Unit_Prize),
                    poids: fixNum(row.Gross_Weight),
                    poidsNet: fixNum(row.Net_Weight),
                    volume: fixNum(row.Volume),
                    origine: row.Country_Origin?.toString() || "CN",
                    regime: row.Regime_Code?.toString() || "",
                    ratio: fixNum(row.Regime_Ratio),
                    groupement: row.Customer_Grouping?.toString() || ""
                })).filter(item => item.numCommande !== "N/A");

                setPreviewData(formattedData);
                setShowPreviewModal(true);
            } catch (error) {
                toast.error("Erreur lors de la lecture du fichier");
            }
        };
        reader.readAsArrayBuffer(file);
        e.target.value = null;
    };

    // Logique de vérification des HS Codes
    const handleValidateAndCheckHS = async () => {
        setImporting(true);
        try {
            const uniqueHS = [...new Set(previewData.map(d => d.hsCode))];
            // On appelle le service pour savoir lesquels n'existent pas
            const checkRes = await folderService.verifyHsCodesExistence(uniqueHS);

            // Si l'API renvoie une liste de codes manquants
            if (checkRes.missing && checkRes.missing.length > 0) {
                setMissingHsCodes(checkRes.missing.map(code => ({ code, libelle: "" })));
                setShowPreviewModal(false);
                setShowHsModal(true);
            } else {
                // Tout existe, on importe directement
                await executeFinalImport();
            }
        } catch (err) {
            toast.error("Erreur lors de la vérification des HS Codes");
        } finally {
            setImporting(false);
        }
    };

    const executeFinalImport = async () => {
        setImporting(true);
        try {
            console.log("ID envoyé :", id)
            const res = await folderService.importColisages(id, previewData);

            if (res.success) {
                toast.success("Importation terminée avec succès");
                setShowPreviewModal(false);
                setShowHsModal(false);
                fetchFolderData();
            }
        } catch (err) {
            console.log("ID envoyé :", id)
            toast.error("Échec de l'importation finale");
        } finally {
            setImporting(false);
        }
    };

    const handleCreateHsAndImport = async () => {
        if (missingHsCodes.some(h => !h.libelle.trim())) {
            return toast.error("Veuillez remplir tous les libellés");
        }
        setImporting(true);
        try {
            // 1. Créer les HS Codes manquants
            await folderService.createMultipleHsCodes(missingHsCodes);
            // 2. Lancer l'importation du colisage
            await executeFinalImport();
        } catch (err) {
            toast.error("Erreur lors de la création des HS Codes");
        } finally {
            setImporting(false);
        }
    };

    const handleDownloadTemplate = () => {
        const link = document.createElement("a");
        link.href = "/template_colisage.xlsx";
        link.download = "template_colisage.xlsx";
        link.click();
    };

    if (loading) return (
        <div className="h-[80vh] w-full flex flex-col items-center justify-center">
            <Loader2 className="w-6 h-6 text-slate-900 animate-spin mb-4" />
            <p className="text-[10px] font-bold text-slate-900 uppercase tracking-[0.2em]">Chargement...</p>
        </div>
    );

    return (
        <div className="max-w-[1600px] mx-auto space-y-6 pb-12 antialiased text-left px-4 md:px-8 bg-white">

            {/* TOOLBAR */}
            <div className="flex justify-between items-center py-2">
                <Button variant="ghost" onClick={() => navigate(-1)} className="h-9 px-0 text-slate-900 group hover:bg-transparent">
                    <ArrowLeft className="w-4 h-4 mr-2 group-hover:-translate-x-1 transition-transform" />
                    <span className="text-[11px] font-bold uppercase tracking-widest">Retour</span>
                </Button>
                <Button variant="outline" onClick={() => setIsUpdateModalOpen(true)} className="h-9 px-4 border-slate-900 text-slate-900 hover:bg-slate-900 hover:text-white rounded-none font-bold text-[10px] uppercase tracking-widest transition-all">
                    Modifier le dossier
                </Button>
            </div>

            {/* ENTÊTE */}
            <div className="border-b border-slate-200 pb-10">
                <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-6">
                    <div className="flex items-center gap-8">
                        <div className="h-20 w-20 bg-slate-900 text-white flex items-center justify-center shrink-0">
                            {dossier?.Libelle_Mode_Transport === 'Sea' ? <Anchor className="w-8 h-8 stroke-[1]" /> : <Truck className="w-8 h-8 stroke-[1]" />}
                        </div>
                        <div>
                            <div className="flex items-center gap-4 mb-2">
                                <h1 className="text-4xl font-black text-slate-900 tracking-tighter uppercase">{dossier?.No_Dossier}</h1>
                                <span className="border border-slate-900 px-2 py-0.5 text-[9px] font-black uppercase tracking-widest">{dossier?.Libelle_Type_Dossier}</span>
                            </div>
                            <div className="flex items-center gap-6 text-[10px] font-bold text-slate-400 uppercase tracking-[0.2em]">
                                RÉF: OT-{dossier?.No_OT} • {dossier?.Description_Dossier || "Aucune description"}
                            </div>
                        </div>
                    </div>
                    <div className="text-right">
                        <span className="text-[9px] font-bold text-slate-400 uppercase tracking-widest block mb-1">Status Actuel</span>
                        <p className="text-sm font-bold text-slate-900 uppercase underline underline-offset-4 decoration-1">{dossier?.Libelle_Etape_Actuelle}</p>
                    </div>
                </div>
            </div>

            {/* GRILLE PRINCIPALE */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 pt-4">
                <div className="lg:col-span-8 space-y-12">
                    <div className="grid grid-cols-4 gap-8">
                        {[
                            { label: 'Poids Brut', val: dossier?.Poids_Brut_Pesee, unit: 'KG' },
                            { label: 'Poids Net', val: dossier?.Poids_Net_Pesee, unit: 'KG' },
                            { label: 'Unités', val: dossier?.Nbre_Paquetage_Pesee, unit: 'PCS' },
                            { label: 'Volume', val: dossier?.Volume_Pesee, unit: 'M³' }
                        ].map((stat, i) => (
                            <div key={i} className="border-l border-slate-100 pl-6">
                                <p className="text-[9px] font-bold text-slate-400 uppercase tracking-widest mb-2">{stat.label}</p>
                                <p className="text-2xl font-black text-slate-900">{stat.val || 0} <span className="text-[10px] text-slate-400 font-normal">{stat.unit}</span></p>
                            </div>
                        ))}
                    </div>

                    <div className="space-y-6 pt-6">
                        <div className="flex items-center gap-8 border-b border-slate-200">
                            {["colisage", "note"].map((tab) => (
                                <button
                                    key={tab}
                                    onClick={() => setActiveTab(tab)}
                                    className={`pb-4 px-2 text-[10px] font-black uppercase tracking-[0.3em] transition-all ${activeTab === tab ? "border-b-2 border-slate-900 text-slate-900" : "text-slate-400 hover:text-slate-600"}`}
                                >
                                    {tab === "colisage" ? "Colisages" : "Note de détails"}
                                </button>
                            ))}
                        </div>

                        {activeTab === "colisage" ? (
                            <div className="space-y-6 animate-in fade-in duration-500">
                                <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-4">
                                    <div className="space-y-4 w-full md:w-auto">
                                        <h3 className="text-lg font-black text-slate-900 uppercase tracking-tighter">Liste des Colisages</h3>
                                        <div className="relative w-full md:w-72">
                                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-400" />
                                            <Input
                                                placeholder="RECHERCHER..."
                                                className="h-9 pl-9 text-[10px] font-bold uppercase rounded-none"
                                                value={searchQuery}
                                                onChange={(e) => setSearchQuery(e.target.value)}
                                            />
                                        </div>
                                    </div>
                                    <div className="flex gap-2">
                                        <input type="file" id="import-colisage" accept=".xlsx, .xls" onChange={handleImportExcel} className="hidden" />
                                        <Button variant="outline" onClick={handleDownloadTemplate} className="h-8 text-[9px] font-black uppercase tracking-widest border-slate-200">
                                            <Download className="w-3 h-3 mr-2" /> Template
                                        </Button>
                                        <Button variant="outline" onClick={() => document.getElementById("import-colisage").click()} className="h-8 text-[9px] font-black uppercase tracking-widest border-slate-200">
                                            <Upload className="w-3 h-3 mr-2" /> Importer
                                        </Button>
                                    </div>
                                </div>

                                <div className="border border-slate-200 rounded-none bg-white overflow-hidden">
                                    <Table>
                                        <TableHeader className="bg-slate-50">
                                            <TableRow>
                                                <TableHead className="text-[9px] font-black uppercase px-6">Commande / Facture</TableHead>
                                                <TableHead className="text-[9px] font-black uppercase">HS Code</TableHead>
                                                <TableHead className="text-[9px] font-black uppercase">Description</TableHead>
                                                <TableHead className="text-[9px] font-black uppercase">Fournisseur</TableHead>
                                                <TableHead className="text-[9px] font-black uppercase text-right">Qté</TableHead>
                                                <TableHead className="text-[9px] font-black uppercase text-right px-6">Valeur</TableHead>
                                            </TableRow>
                                        </TableHeader>
                                        <TableBody>
                                            {paginatedColisages.length > 0 ? (
                                                paginatedColisages.map((item) => (
                                                    <TableRow key={item.ID_Colisage_Dossier} className="hover:bg-slate-50/50">
                                                        <TableCell className="px-6 py-3">
                                                            <div className="text-[10px] font-black">{item.No_Commande}</div>
                                                            <div className="text-[9px] text-slate-400">{item.No_Facture}</div>
                                                        </TableCell>
                                                        <TableCell>
                                                            <span className={`text-[9px] font-black px-2 py-0.5 ${item.HS_Code === "0" ? "bg-amber-100 text-amber-700" : "bg-slate-100 text-slate-700"}`}>
                                                                {item.HS_Code}
                                                            </span>
                                                        </TableCell>
                                                        <TableCell className="max-w-[200px] truncate text-[10px]">{item.Description_Colis}</TableCell>
                                                        <TableCell className="text-[10px] font-bold">{item.Nom_Fournisseur}</TableCell>
                                                        <TableCell className="text-right text-[10px] font-black">{item.Qte_Colis?.toLocaleString()}</TableCell>
                                                        <TableCell className="text-right px-6 text-[10px] font-black">{item.Valeur_Colis?.toLocaleString()}</TableCell>
                                                    </TableRow>
                                                ))
                                            ) : (
                                                <TableRow>
                                                    <TableCell colSpan={6} className="h-32 text-center text-[11px] text-slate-400">
                                                        <PackageSearch className="w-5 h-5 mx-auto mb-2 opacity-20" />
                                                        Aucun colisage trouvé.
                                                    </TableCell>
                                                </TableRow>
                                            )}
                                        </TableBody>
                                    </Table>
                                    {totalPages > 1 && (
                                        <div className="flex items-center justify-between px-6 py-4 bg-slate-50 border-t">
                                            <span className="text-[10px] font-bold text-slate-500 uppercase">Page {currentPage} / {totalPages}</span>
                                            <div className="flex gap-2">
                                                <Button size="sm" variant="outline" onClick={() => setCurrentPage(p => p - 1)} disabled={currentPage === 1}><ChevronLeft className="w-4 h-4" /></Button>
                                                <Button size="sm" variant="outline" onClick={() => setCurrentPage(p => p + 1)} disabled={currentPage === totalPages}><ChevronRight className="w-4 h-4" /></Button>
                                            </div>
                                        </div>
                                    )}
                                </div>
                            </div>
                        ) : (
                            <div className="space-y-6 animate-in fade-in duration-500">
                                <div className="flex justify-between items-end">
                                    <h3 className="text-lg font-black text-slate-900 uppercase tracking-tighter">Note de Détails Technique</h3>
                                    <Button
                                        disabled={colisages.length === 0}
                                        onClick={() => setShowNoteModal(true)}
                                        className="h-9 bg-slate-900 text-white text-[10px] font-black uppercase tracking-widest rounded-none"
                                    >
                                        Générer la note
                                    </Button>
                                </div>

                                <div className="border border-slate-900 p-12 text-center bg-slate-50 border-dashed">
                                    <FileText className="w-10 h-10 mx-auto text-slate-200 mb-4" />
                                    <p className="text-[11px] font-bold text-slate-500 uppercase tracking-[0.2em]">
                                        {colisages.length > 0
                                            ? `${colisages.length} lignes de colisage prêtes pour l'exportation`
                                            : "Aucune donnée de colisage disponible"}
                                    </p>
                                </div>
                            </div>
                        )}
                    </div>
                </div>

                {/* SIDEBAR */}
                <div className="lg:col-span-4 space-y-8">
                    <div className="bg-slate-50 p-8 space-y-8 border border-slate-100">
                        <h2 className="text-[10px] font-black text-slate-900 uppercase tracking-[0.3em] flex items-center gap-2">
                            <Clock className="w-3.5 h-3.5" /> Chronologie
                        </h2>
                        <div className="space-y-6 border-l border-slate-200 ml-1 pl-6">
                            <TimelineItem label="Date Création" date={dossier?.Date_Creation} />
                            <TimelineItem label="Ouverture Dossier" date={dossier?.Date_Ouverture_Dossier} />
                        </div>
                    </div>
                    <div className="bg-slate-900 text-white p-6">
                        <p className="text-[9px] font-bold text-slate-400 uppercase tracking-widest mb-4">Emplacement</p>
                        <h3 className="text-lg font-bold uppercase tracking-tighter mb-1">{dossier?.Libelle_Pays || "N/A"}</h3>
                        <p className="text-[10px] text-slate-400 uppercase font-medium">{dossier?.Nom_Branche}</p>
                    </div>
                </div>
            </div>

            <UpdateFolderModal open={isUpdateModalOpen} onOpenChange={setIsUpdateModalOpen} folderData={dossier} onSuccess={fetchFolderData} />

            {/* MODALE 1 : APERÇU EXCEL */}
            {showPreviewModal && (
                <ModalPortal title="Vérification des données" onClose={() => setShowPreviewModal(false)}>
                    <div className="space-y-5">
                        <div className="max-h-[400px] overflow-auto border border-slate-200">
                            <Table>
                                <TableHeader className="bg-white sticky top-0 z-10">
                                    <TableRow>
                                        <TableHead className="text-[10px] font-bold">Commande</TableHead>
                                        <TableHead className="text-[10px] font-bold">Fournisseur</TableHead>
                                        <TableHead className="text-[10px] font-bold">HS Code</TableHead>
                                        <TableHead className="text-[10px] font-bold text-right px-4">Poids (kg)</TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {previewData.map((row, idx) => (
                                        <TableRow key={idx} className="h-10 hover:bg-slate-50">
                                            <TableCell className="text-[11px] font-mono font-bold text-blue-700">{row.numCommande}</TableCell>
                                            <TableCell className="text-[11px] uppercase">{row.fournisseur}</TableCell>
                                            <TableCell className="text-[11px] font-mono">{row.hsCode}</TableCell>
                                            <TableCell className="text-[11px] font-black text-right px-4">{row.poids}</TableCell>
                                        </TableRow>
                                    ))}
                                </TableBody>
                            </Table>
                        </div>
                        <div className="flex justify-end gap-3 pt-4 border-t">
                            <Button variant="ghost" onClick={() => setShowPreviewModal(false)}>Annuler</Button>
                            <Button
                                className="bg-slate-900 text-white font-bold uppercase text-[10px]"
                                disabled={importing}
                                onClick={handleValidateAndCheckHS}
                            >
                                {importing ? <Loader2 className="w-4 h-4 animate-spin" /> : "Vérifier et Continuer"}
                            </Button>
                        </div>
                    </div>
                </ModalPortal>
            )}
            {/* MODALE 3 : GÉNÉRATION DE LA NOTE DE DÉTAILS */}
            {showNoteModal && (
                <ModalPortal title="Paramètres de la Note de Détails" className="w-120!important" onClose={() => setShowNoteModal(false)}>
                    <div className="space-y-6 ">
                        <div className="p-4 bg-blue-50 border border-blue-100 flex gap-3">
                            <Clock className="w-5 h-5 text-blue-600" />
                            <div>
                                <p className="text-[11px] text-blue-900 font-bold uppercase">Date de Taxation</p>
                                <p className="text-[10px] text-blue-800">La date choisie servira à récupérer le taux de change officiel en vigueur.</p>
                            </div>
                        </div>

                        <div className="space-y-2">
                            <label className="text-[10px] font-black uppercase tracking-widest text-slate-400">Choisir une date</label>
                            <Input
                                type="date"
                                value={selectedDate}
                                onChange={(e) => setSelectedDate(e.target.value)}
                                className="h-12 text-sm font-bold rounded-none border-slate-900 focus-visible:ring-0"
                            />
                        </div>

                        <div className="flex justify-end gap-3 pt-6 border-t mt-4">
                            <Button variant="ghost" onClick={() => setShowNoteModal(false)}>
                                Annuler
                            </Button>
                            <Button
                                className="bg-slate-900 text-white font-bold uppercase text-[10px] h-10 px-6"
                                disabled={verifyingRate}
                                onClick={handleGenerateNote}
                            >
                                {verifyingRate ? (
                                    <>
                                        <Loader2 className="w-4 h-4 animate-spin mr-2" />
                                        Vérification...
                                    </>
                                ) : (
                                    "Vérifier et Générer"
                                )}
                            </Button>
                        </div>
                    </div>
                </ModalPortal>
            )}
            {/* MODALE 2 : HS CODES MANQUANTS */}
            {showHsModal && (
                <ModalPortal title="HS Codes inexistants" onClose={() => setShowHsModal(false)}>
                    <div className="space-y-6">
                        <div className="p-4 bg-amber-50 border border-amber-200 flex gap-3">
                            <AlertTriangle className="w-5 h-5 text-amber-600" />
                            <div>
                                <p className="text-[11px] text-amber-900 font-bold uppercase">Action requise</p>
                                <p className="text-[10px] text-amber-800">Les codes ci-dessous ne sont pas dans la base. Veuillez renseigner leur libellé.</p>
                            </div>
                        </div>

                        <div className="border border-slate-200">
                            <Table>
                                <TableHeader className="bg-slate-50">
                                    <TableRow>
                                        <TableHead className="text-[10px] font-black uppercase">Code</TableHead>
                                        <TableHead className="text-[10px] font-black uppercase">Libellé (Champ requis)</TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {missingHsCodes.map((item, idx) => (
                                        <TableRow key={idx}>
                                            <TableCell className="font-mono font-bold text-sm">{item.code}</TableCell>
                                            <TableCell>
                                                <Input
                                                    className="h-9 text-[11px] rounded-none focus-visible:ring-slate-900"
                                                    placeholder=""
                                                    value={item.libelle}
                                                    onChange={(e) => {
                                                        const copy = [...missingHsCodes];
                                                        copy[idx].libelle = e.target.value;
                                                        setMissingHsCodes(copy);
                                                    }}
                                                />
                                            </TableCell>
                                        </TableRow>
                                    ))}
                                </TableBody>
                            </Table>
                        </div>

                        <div className="flex justify-end gap-3 pt-4 border-t">
                            <Button variant="ghost" onClick={() => { setShowHsModal(false); setShowPreviewModal(true); }}>
                                Retour
                            </Button>
                            <Button
                                className="bg-slate-900 text-white font-bold uppercase text-[10px]"
                                disabled={importing || missingHsCodes.some(h => !h.libelle.trim())}
                                onClick={handleCreateHsAndImport}
                            >
                                {importing ? <Loader2 className="w-4 h-4 animate-spin" /> : "Enregistrer et Importer"}
                            </Button>
                        </div>
                    </div>
                </ModalPortal>
            )}
        </div>
    );
}