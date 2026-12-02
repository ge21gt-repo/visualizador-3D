import { AxiosInstance } from "axios";
import Keycloak, { KeycloakInitOptions } from "keycloak-js";
import {
  createContext,
  PropsWithChildren,
  useCallback,
  useContext,
  useEffect,
  useState
} from "react";
import { httpClient as httpApiClient } from "../api";

const kc: Keycloak = new Keycloak({
  realm: "idesp-realm",
  url: import.meta.env.VITE_KEYCLOAK_URL,
  clientId: "front-end-client"
});

export type KeycloakService = {
  token?: string;
  kc: Keycloak;
  initKeycloak: (
    onAuthenticatedCallback: () => void,
    setIsAuthenticated: (isAuthenticated: boolean) => void
  ) => void;
  doLogin: () => void;
  doLogout: () => void;
  getToken: () => string | undefined;
  getTokenParsed: () => Keycloak.KeycloakTokenParsed | undefined;
  isLoggedIn: () => boolean;
  updateToken: (successCallback: () => void, minValidity?: number) => void;
  getUsername: () => string | null;
  getUserSub: () => string | null;
  hasRole: (role: string) => boolean;
  hasResourceRole: (role: string) => boolean;
  isKeycloakInitialized: boolean;
  isAuthenticaded: boolean;
};

export const KeyCloakContext = createContext<KeycloakService | null>(null);

function intenceptor(httpClient: AxiosInstance, token?: string) {
  httpClient.interceptors.request.use(async (config) => {
    const appHost = import.meta.env.VITE_IDESP_URL;
    if (!config.url!.startsWith(appHost)) {
      if (config.headers["Authorization"]) {
        delete config.headers["Authorization"];
      }
      return config;
    }

    if (token && token != "null") {
      config.headers["Authorization"] = `Bearer ${token}`;
    }
    return config;
  });
}

export function KeyCloakProvider({
  children,
  httpClient,
  ...initiOptions
}: PropsWithChildren<KeycloakInitOptions & { httpClient?: AxiosInstance }>) {
  const [isKeycloakInitialized, setInitialized] = useState(false);
  const [isAuthenticaded, setAuthenticated] = useState(false);
  const [token, setToken] = useState<string | undefined>(undefined);
  const initKeycloak = useCallback(
    (
      onAuthenticatedCallback: () => void,
      setIsAuthenticated: (isAuthenticated: boolean) => void
    ) => {
      if (isKeycloakInitialized) {
        console.warn("Keycloak is already initialized.");
        return;
      }

      kc.init(initiOptions).then((authenticated) => {
        setIsAuthenticated(authenticated);
        setAuthenticated(authenticated);
        kc.updateToken().then(() => {
          intenceptor(httpApiClient, kc.token);
          if (httpClient) intenceptor(httpClient, kc.token);

          setToken(kc.token);
          sessionStorage.setItem("token", kc.token!);
        });
        if (authenticated) {
          intenceptor(httpApiClient, kc.token);
          if (httpClient) intenceptor(httpClient, kc.token);

          setToken(kc.token);
          sessionStorage.setItem("token", kc.token!);

          onAuthenticatedCallback();
        }
      });

      setInitialized(true);
    },
    [httpClient, initiOptions, isKeycloakInitialized]
  );

  useEffect(() => {
    if (isAuthenticaded) return;
    initKeycloak(
      () => {},
      () => {}
    );
  }, [initKeycloak, isAuthenticaded]);

  const doLogin = kc.login;

  const doLogout = () => {
    sessionStorage.removeItem("token");
    kc.logout()
  };

  const getToken = () => kc.token;

  const getTokenParsed = () => kc.tokenParsed;

  const isLoggedIn = () => !!kc.token;

  const updateToken = (successCallback: () => void, minValidity = 5) =>
    kc.updateToken(minValidity).then(successCallback).catch(doLogin);

  const getUsername = (): string | null => kc.tokenParsed?.preferred_username;

  const getUserSub = (): string | null => kc.tokenParsed?.sub ?? null;

  const hasRole = (role: string) => kc.hasRealmRole(role);

  const hasResourceRole = (role) =>
    kc.hasResourceRole(
      role,
      import.meta.env.VITE_KEYCLOAK_RESOURCE_CLIENT || ""
    );

  useEffect(() => {
    if (httpClient && token) intenceptor(httpClient, token);
  }, [httpClient, isKeycloakInitialized, isAuthenticaded, token]);

  const provider: KeycloakService = {
    kc,
    initKeycloak,
    doLogin,
    doLogout,
    getToken,
    getTokenParsed,
    isLoggedIn,
    updateToken,
    getUsername,
    getUserSub,
    hasRole,
    hasResourceRole,
    isKeycloakInitialized,
    isAuthenticaded,
    token
  };

  return (
    <KeyCloakContext.Provider value={provider}>
      {children}
    </KeyCloakContext.Provider>
  );
}

export const useKc = () => useContext(KeyCloakContext)!;
