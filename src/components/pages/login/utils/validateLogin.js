
export function validateLogin(data) {
    const errors = [];

    const emailEmpty = !data.email || data.email.trim() === "";
    const passwordEmpty = !data.password || data.password.trim() === "";
    if (emailEmpty && passwordEmpty) {
        errors.push("Veuillez renseigner tous les champs.");
        return { isValid: false, errors };
    }

    if (emailEmpty) {
        errors.push("Le nom d'utilisateur est obligatoire.");
    }

    if (passwordEmpty) {
        errors.push("Le mot de passe est obligatoire.");
    }

    return {
        isValid: errors.length === 0,
        errors,
    };
}
