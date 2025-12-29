import { Configuration, PopupRequest } from "@azure/msal-browser";

export const TEST_USERS: string[] = [
  //'valvarezo@emin.cl'
];

export const msalConfig: Configuration = {
  auth: {
    clientId: "a277daa6-8dba-4c30-90fb-8cb9482db95c", // Replace with your Azure AD app client ID
    authority: "https://login.microsoftonline.com/85c3e0e9-2cac-4681-957d-7990f8e0b4a0", // Replace with your tenant ID
    redirectUri: window.location.origin,
    navigateToLoginRequestUrl: false
  },
  cache: {
    cacheLocation: "sessionStorage",
    storeAuthStateInCookie: false
  }
};

export const loginRequest: PopupRequest = {
  scopes: ["User.Read", "openid", "profile", "email"]
};

export const graphConfig = {
  graphMeEndpoint: "https://graph.microsoft.com/v1.0/me"
};

// Configuración de cuentas genéricas
export const GENERIC_ACCOUNTS = [
  'induccion@emin.cl',
  'induccion2@emin.cl'
];

// Función auxiliar para verificar si es cuenta genérica
export const isGenericAccount = (email: string): boolean => {
  return GENERIC_ACCOUNTS.includes(email.toLowerCase().trim());
};