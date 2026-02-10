// components/AlertMessage.jsx

import { Alert, AlertTitle, AlertDescription } from "@/components/ui/alert";
import {
    AlertTriangle,
    CheckCircle,
    Info,
    AlertCircle,
} from "lucide-react";

export default function AlertMessage({ variant = "info", title, description }) {
    if (!title && !description) return null;

    // Icônes selon la variante
    const icons = {
        success: <CheckCircle className="h-5 w-5 text-green-600" />,
        warning: <AlertTriangle className="h-5 w-5 text-yellow-600" />,
        destructive: <AlertCircle className="h-5 w-5 text-red-600" />,
        info: <Info className="h-5 w-5 text-blue-600" />,
    };

    return (
        <Alert variant={variant} className="flex items-start gap-3">
            {icons[variant]}

            <div>
                <AlertTitle className="font-semibold">{title}</AlertTitle>
                <AlertDescription className="text-sm opacity-90 mt-1">
                    {description}
                </AlertDescription>
            </div>
        </Alert>
    );
}
