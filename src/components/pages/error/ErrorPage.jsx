import React from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { FileIcon, OctagonAlert } from "lucide-react";
import { useNavigate } from "react-router-dom";

function ErrorPage() {
    const  navigate = useNavigate();
    const handlePreview = () => {
        // window.location.href = "/"
        navigate("/")
    };

    return (
        <div className="flex flex-col justify-between items-center min-h-screen bg-gray-50 p-2">
            <div className="flex flex-col justify-center items-center grow">
                <Card className="p-10 shadow-lg rounded-2xl">
                    <CardContent className="flex flex-col justify-center items-center">
                        <OctagonAlert className="w-20 h-20 text-red-500 mb-4" />
                        <h1 className="text-xl font-semibold ">Page Introuvable</h1>
                        <Button onClick={handlePreview} className="px-6 py-3  mt-4">
                            Retour à la page d'accueil
                        </Button>
                    </CardContent>
                </Card>

            </div>
        </div>
    );
}

export default ErrorPage;
