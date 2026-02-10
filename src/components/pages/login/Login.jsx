import {
    Field,
    FieldDescription,
    FieldGroup,
    FieldLabel,
    FieldSet,
} from "@/components/ui/field";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Spinner } from "@/components/ui/spinner";
import AlertMessage from "../../ui-components/Alert/AlertMessage";
import { getUserProfile, handleSubmitData } from "./services/loginService";
import { useForm } from "react-hook-form";
import { loginRules } from "./utils/loginFormRules";
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { GoogleLogin } from "@react-oauth/google";
import { jwtDecode } from "jwt-decode";

export function Login() {
    const navigate = useNavigate();
    const [loading, setLoading] = useState(false);
    const [errorMessage, setErrorMessage] = useState("");
    const [successMessage, setSuccessMessage] = useState("");

    const handleGoogleLoginError = () => {
        setErrorMessage("Échec de la connexion avec Google.");
    };
    const handleGoogleLoginSuccess = (credentialResponse) => {
        try {
            const token = credentialResponse.credential;
            const userInfo = jwtDecode(token);

            if (userInfo) {
                const user = {
                    id: userInfo.sub,
                    Nom_Utilisateur: userInfo.name, // On utilise la même clé que le SQL
                    image: userInfo.picture,
                    isGoogle: true
                };

                localStorage.setItem("token", token);
                localStorage.setItem("user", JSON.stringify(user));
                setSuccessMessage("Authentification Google réussie");
                setTimeout(() => navigate("/dashboard"), 2000);
            }
        } catch (err) {
            setErrorMessage("Erreur lors de la connexion Google.");
        }
    };

    const { register, handleSubmit, formState: { errors } } = useForm();

    async function onSubmit(data) {
        setErrorMessage("");
        setLoading(true);

        try {
            const loginResponse = await handleSubmitData(data);
            
            if (loginResponse && loginResponse.token) {
                const token = loginResponse.token;
                localStorage.setItem("token", token);

                const userProfile = await getUserProfile(token);

                const userToStore = {
                    id: userProfile.ID_Utilisateur,
                    Nom_Utilisateur: userProfile.Nom_Utilisateur,
                    Date_Creation: userProfile.Date_Creation,
                    image: null 
                };
                // console.log(userToStore)
                localStorage.setItem("user", JSON.stringify(userToStore));
                
                setSuccessMessage(loginResponse.message);
                setTimeout(() => navigate("/dashboard"), 2000);
            }
        } catch (error) {
            setErrorMessage(error.message || "Erreur lors de l'authentification");
        } finally {
            setLoading(false);
        }
    }


    return (
        <div className="min-h-screen w-full flex items-center justify-center bg-gray-50 p-4">
            <div className="w-full max-w-4xl bg-white shadow-xl rounded-2xl overflow-hidden grid grid-cols-1 md:grid-cols-2">

                {/* CÔTÉ GAUCHE : FORMULAIRE */}
                <div className="flex flex-col justify-center p-8 md:p-12">
                    <h2 className="text-3xl font-bold mb-4 text-gray-800">Connexion</h2>

                    <FieldDescription className="mb-8 text-gray-600">
                        Bienvenue sur votre plateforme numérique de Pré-saisie Douanière
                    </FieldDescription>
                    
                    {errorMessage && <AlertMessage variant="destructive" title={errorMessage} />}
                    {successMessage && <AlertMessage variant="success" title={successMessage} />}

                    <form onSubmit={handleSubmit(onSubmit)} className="w-full space-y-4">
                        <FieldSet>
                            <FieldGroup className="space-y-4">
                                <Field>
                                    <FieldLabel htmlFor="username">Nom d'utilisateur</FieldLabel>
                                    <Input
                                        id="username"
                                        type="text"
                                        disabled={loading}
                                        {...register("username", loginRules.username)}
                                        placeholder="Exemple: Ruphin"
                                        className={errors.username ? "border-red-500" : ""}
                                    />
                                    {errors.username && (
                                        <p className="text-red-500 text-sm mt-1">{errors.username.message}</p>
                                    )  }
                                </Field>

                                <Field>
                                    <FieldLabel htmlFor="code">Code</FieldLabel>
                                    <Input
                                        id="code"
                                        type="password"
                                        disabled={loading}
                                        {...register("code", loginRules.code)}
                                        placeholder="Votre code secret"
                                        className={errors.code ? "border-red-500" : ""}
                                    />
                                    {errors.code && (
                                        <p className="text-red-500 text-sm mt-1">{errors.code.message}</p>
                                    )}
                                </Field>
                            </FieldGroup>

                            <div className="mt-6 flex items-center gap-2">
                                <Button type="submit" className="w-full" disabled={loading}>
                                    {loading ? "Vérification..." : "Se connecter"}
                                </Button>
                                {loading && <Spinner />}
                            </div>
                        </FieldSet>

                        <div className="w-full flex justify-center items-center my-4">
                            <span className="w-full border-t border-gray-200"></span>
                            <span className="px-3 text-gray-400 text-sm italic whitespace-nowrap">ou</span>
                            <span className="w-full border-t border-gray-200"></span>
                        </div>

                        <div className="flex justify-center">
                            <GoogleLogin
                                onSuccess={handleGoogleLoginSuccess}
                                onError={handleGoogleLoginError}
                                theme="filled_blue"
                                text="continue_with"
                                shape="pill"
                            />
                        </div>
                    </form>
                </div>

                {/* CÔTÉ DROIT : IMAGE & LOGO */}
                <div className="hidden md:block relative">
                    <img
                        src="/container.jpeg"
                        alt="Illustration Douane"
                        className="w-full h-full object-cover"
                    />
                    <div className="absolute inset-0 bg-black/60" />
                    <div className="absolute inset-0 flex flex-col items-center justify-center p-6 text-center">
                        <img
                            src="/logo-navitrans.svg"
                            alt="Logo Navitrans"
                            className="w-32 h-32 object-contain mb-4 opacity-90"
                        />
                        <p className="text-white font-medium">Navitrans Pré-saisie</p>
                    </div>
                </div>

            </div>
        </div>
    );
}