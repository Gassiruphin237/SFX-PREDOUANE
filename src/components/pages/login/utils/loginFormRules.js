export const loginRules = {
  username: {
    required: "Le nom d'utilisateur est obligatoire.",
    minLength: {
      value: 3,
      message: "Le nom d'utilisateur doit contenir au moins 3 caractères."
    }
  },

  code: {
    required: "Le code est obligatoire.",
    minLength: {
      value: 4, 
      message: "Le code doit contenir au moins 4 caractères."
    }
  }
};