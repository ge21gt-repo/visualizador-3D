import DropdownMenu from "../../../components/navBar/UserMenu";
import { useKc } from "../../../service/auth/useKc";

export function DoLogin() {
  const UserService = useKc();

  const handleLogin = () => {
    UserService.doLogin();
  };

  if (UserService?.isAuthenticaded) {
    return (
      <div className="">
        <DropdownMenu />
      </div>
    );
  }

  return (
    <button
      className="inline-flex h-10 w-[95px] items-center justify-center gap-4 whitespace-nowrap rounded-md bg-slate-500 px-4 py-0 text-sm font-medium text-primary-foreground ring-offset-background transition-colors hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50"
      onClick={handleLogin}
    >
      Login
    </button>
  );
}
