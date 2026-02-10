import { useState, useEffect } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Save, Loader2, Package, Weight, Maximize, FilePlus, Info, AlignLeft, Hash } from "lucide-react";
import folderService from "./services/folderServices";
import { toast } from "sonner";

export function CreateFolderModal({ open, onOpenChange, onSuccess }) {
    const [loading, setLoading] = useState(false);
    const [options, setOptions] = useState({ clients: [], users: [], types: [] });

    const getUserId = () => {
        try {
            const token = localStorage.getItem('token');
            return token ? JSON.parse(atob(token.split('.')[1])).userId : 1;
        } catch { return 1; }
    };

    const [formData, setFormData] = useState({
        branche: 0,
        client: "",
        typeDossier: "",
        description: "",
        noOT: "",
        noDossier: "",
        nbrePaquetage: 0,
        poidsBrut: 0,
        poidsNet: 0,
        volume: 0,
        responsableId: getUserId()
    });

    useEffect(() => {
        if (open) {
            folderService.getFormOptions().then(data => {
                setOptions({
                    ...data,
                    types: data.etapes || []
                });
            });
        }
    }, [open]);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        try {
            await folderService.createFolder(formData);
            toast.success("Dossier créé avec succès", {
                description: `Réf: ${formData.noDossier}`,
            });
            if (onSuccess) onSuccess();
            onOpenChange(false);
        } catch (error) {
            toast.error("Erreur de création", {
                description: error.message || "Vérifiez les champs obligatoires."
            });
        } finally {
            setLoading(false);
        }
    };

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="max-w-2xl p-0 overflow-hidden border-slate-200 rounded-lg shadow-2xl bg-white antialiased">

                {/* --- HEADER --- */}
                <div className="px-6 py-4 border-b border-slate-100 bg-slate-50/50 flex items-center justify-between">
                    <DialogHeader>
                        <DialogTitle className="text-sm font-bold text-slate-900 flex items-center gap-2 uppercase tracking-widest">
                            <FilePlus className="w-4 h-4 text-slate-400" />
                            Ouverture de Nouveau Dossier
                        </DialogTitle>
                    </DialogHeader>
                </div>

                <form onSubmit={handleSubmit} className="flex flex-col max-h-[85vh]">
                    <div className="p-6 space-y-8 overflow-y-auto overflow-x-hidden custom-scrollbar">

                        {/* SECTION 1 : IDENTIFICATION */}
                        <div className="space-y-4">
                            <div className="flex items-center gap-2 pb-2 border-b border-slate-50">
                                <Hash className="w-3.5 h-3.5 text-slate-400" />
                                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-[0.2em]">Identification Flux</span>
                            </div>

                            <div className="grid grid-cols-2 gap-x-6 gap-y-4">
                                <div className="col-span-2 space-y-1.5">
                                    <Label className="text-[11px] font-bold text-slate-500 uppercase tracking-tighter ml-0.5">Entité Client</Label>
                                    <Select onValueChange={(v) => setFormData({ ...formData, client: v })}>
                                        <SelectTrigger className="h-9 w-full! border-slate-200 rounded bg-white text-xs font-semibold focus:ring-1 focus:ring-slate-900 shadow-sm">
                                            <SelectValue placeholder="Sélectionner le donneur d'ordre..." />
                                        </SelectTrigger>
                                        <SelectContent>
                                            {options.clients?.map((c) => (
                                                <SelectItem key={c.ID_Client || c["ID Client"]} value={(c.ID_Client || c["ID Client"]).toString()} className="text-xs font-medium">
                                                    {c.Nom_Client || c["Nom Client"]}
                                                </SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>
                                </div>

                                <div className="space-y-1.5">
                                    <Label className="text-[11px] font-bold text-slate-500 uppercase tracking-tighter ml-0.5">Type de Dossier</Label>
                                    <Select onValueChange={(v) => setFormData({ ...formData, typeDossier: v })}>
                                        <SelectTrigger className="h-9 w-full! border-slate-200 rounded bg-white text-xs font-semibold shadow-sm">
                                            <SelectValue placeholder="Nature..." />
                                        </SelectTrigger>
                                        <SelectContent>
                                            {options.types?.map(t => (
                                                <SelectItem key={t.ID_Type_Dossier || t.id} value={(t.ID_Type_Dossier || t.id).toString()} className="text-xs font-medium">
                                                    {t.Libelle_Type_Dossier || t.label}
                                                </SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>
                                </div>

                                <div className="space-y-1.5">
                                    <Label className="text-[11px] font-bold text-slate-500 uppercase tracking-tighter ml-0.5">Référence Dossier</Label>
                                    <Input
                                        placeholder="Ex: PRD-2026-..."
                                        className="h-9 border-slate-200 rounded bg-white text-xs font-bold placeholder:font-normal focus-visible:ring-slate-900 shadow-sm"
                                        onChange={e => setFormData({ ...formData, noDossier: e.target.value })}
                                        required
                                    />
                                </div>

                            </div>
                        </div>
                        <div className="space-y-1.5 ">
                            <Label className="text-[11px] font-bold text-slate-500 uppercase tracking-tighter ml-0.5">N° Ordre de Transit (OT)</Label>
                            <Input
                                placeholder="Ex: OT-882"
                                className="h-9 w-full! border-slate-200 rounded bg-white text-xs font-semibold shadow-sm"
                                onChange={e => setFormData({ ...formData, noOT: e.target.value })}
                            />
                        </div>
                        {/* SECTION 2 : CARGAISON */}
                        <div className="space-y-4">
                            <div className="flex items-center gap-2 pb-2 border-b border-slate-50">
                                <Package className="w-3.5 h-3.5 text-slate-400" />
                                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-[0.2em]">Spécifications Techniques</span>
                            </div>

                            <div className="grid grid-cols-4 gap-4">
                                <div className="space-y-1.5">
                                    <Label className="text-[10px] font-bold text-slate-500 uppercase tracking-tighter">Nb Colis</Label>
                                    <Input type="number" className="h-9 border-slate-200 rounded text-xs font-bold" onChange={e => setFormData({ ...formData, nbrePaquetage: e.target.value })} />
                                </div>
                                <div className="space-y-1.5">
                                    <Label className="text-[10px] font-bold text-slate-500 uppercase tracking-tighter">Volume (m³)</Label>
                                    <Input type="number" step="0.01" className="h-9 border-slate-200 rounded text-xs font-bold" onChange={e => setFormData({ ...formData, volume: e.target.value })} />
                                </div>
                                <div className="space-y-1.5">
                                    <Label className="text-[10px] font-bold text-slate-500 uppercase tracking-tighter">Poids Net (kg)</Label>
                                    <Input type="number" className="h-9 border-slate-200 rounded text-xs font-bold" onChange={e => setFormData({ ...formData, poidsNet: e.target.value })} />
                                </div>
                                <div className="space-y-1.5">
                                    <Label className="text-[10px] font-bold text-slate-500 uppercase tracking-tighter">Poids Brut (kg)</Label>
                                    <Input type="number" className="h-9 border-slate-200 rounded text-xs font-bold" onChange={e => setFormData({ ...formData, poidsBrut: e.target.value })} />
                                </div>
                            </div>

                            <div className="space-y-1.5 pt-2">
                                <Label className="text-[11px] font-bold text-slate-500 uppercase tracking-tighter flex items-center gap-2">
                                    <AlignLeft className="w-3 h-3" /> Description Marchandise
                                </Label>
                                <textarea
                                    className="w-full min-h-[70px] p-3 rounded border border-slate-200 bg-white focus:ring-1 focus:ring-slate-900 outline-none text-xs font-medium placeholder:font-normal shadow-sm"
                                    placeholder="Détails du contenu, nature des produits..."
                                    onChange={e => setFormData({ ...formData, description: e.target.value })}
                                />
                            </div>
                        </div>
                    </div>

                    {/* --- FOOTER --- */}
                    <DialogFooter className="p-4 bg-slate-50/80 border-t border-slate-200 flex items-center justify-end gap-3 shrink-0">
                        <Button
                            type="button"
                            variant="ghost"
                            onClick={() => onOpenChange(false)}
                            className="h-9 px-4 text-xs font-bold text-slate-500 hover:text-slate-900 transition-colors"
                        >
                            ANNULER
                        </Button>
                        <Button
                            type="submit"
                            disabled={loading}
                            className="h-9 px-6 bg-slate-900 hover:bg-slate-800 text-white text-[11px] font-black rounded shadow-lg shadow-slate-200 active:scale-95 transition-all"
                        >
                            {loading ? <Loader2 className="animate-spin mr-2 w-3.5 h-3.5" /> : <Save className="mr-2 w-3.5 h-3.5" />}
                            OUVRIR LE DOSSIER
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    );
}