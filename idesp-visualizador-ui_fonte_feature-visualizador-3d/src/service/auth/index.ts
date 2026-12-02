import { JwtDecoded } from './index.d';
import { jwtDecode } from "jwt-decode"
import { useKc } from './useKc';


export function getRole() {
  return AuthService.getRoles();
}
function toUpperCase(role: string = "") {
  return role?.toUpperCase?.() ?? "";
}
export function useAuthHook() {
  const { hasResourceRole } = useKc();
  const isAdmin = hasResourceRole("ADMIN") || hasResourceRole("GESTOR");
  return {
    isAdmin,
  };
}

export function getUser() {
  return AuthService.getUser();
}

export class AuthService {
  public static getToken(ignoreThrow = true) {
    const token = sessionStorage.getItem("token");

    if (!token && !ignoreThrow) throw new Error("Token not found");
    return token;
  }

  public static getUser(): JwtDecoded | null {
    const token = this.getToken();

    if (!token) return null;

    return jwtDecode(token);
  }

  public static getRoles() {
    const token = this.getUser();

    if (!token) return [];

    return token?.realm_access?.roles ?? [];
  }

  public static getHeadersToken() {
    const token = this.getToken(false);
    return {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    };
  }
}
