import { Popconfirm, Tag } from "antd";
import { useKc } from "../../../../service/auth/useKc";
import { Avatar, AvatarFallback } from "../../ui/avatar";
import User from "../../../../assets/user.svg";
import { capitalize } from "../../../../utils/jsonUtil";

export function UserProfile() {
  const UserService = useKc();
  const tokenParsed = UserService.getTokenParsed();
  const handleLogout = () => {
    sessionStorage.removeItem("token");
    UserService.doLogout();
  };
  const handleLogin = () => {
    UserService.doLogin();
  };

  const okText = UserService.isAuthenticaded ? "Sair" : "Login";

  const icon = UserService.isAuthenticaded ? (
    <Avatar className="w-7 h-7">
      <AvatarFallback>
        {tokenParsed
          ? UserService.getUsername()?.slice(0, 1).toUpperCase()
          : "U"}
      </AvatarFallback>
    </Avatar>
  ) : (
    <img src={User} alt="user" />
  );

  const onConfirm = UserService.isAuthenticaded ? handleLogout : handleLogin;

  return (
    <Popconfirm
      placement="leftBottom"
      trigger={["click", "hover"]}
      title={capitalize(UserService?.getUsername?.() ?? "Anônimo")}
      icon={<img src={User} alt="user" />}
      okText={okText}
      showCancel={false}
      onConfirm={onConfirm}
    >
      <button className="mb-2 border-none bg-[#E9E6DD] p-2 outline-none hover:bg-[#DCD8CB]">
        {icon}
      </button>
    </Popconfirm>
  );
}
