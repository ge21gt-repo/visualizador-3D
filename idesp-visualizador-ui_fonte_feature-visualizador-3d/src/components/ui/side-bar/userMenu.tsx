import Menu from "../../../assets/menu.svg";
import Home from "../../../assets/home.svg";
import { EditMiddleBar } from "../dialog/triggers/edit-middle-bar";
import { useKc } from "../../../service/auth/useKc";
import { UserProfile } from "./actions/user-profile";
import { EDITABLE_RULES } from "../../Map/popup/identify/wfst/edit-feature";

export const UserMenu = () => {
  const kc = useKc();
  const handlePlugins = EDITABLE_RULES.some(kc.hasResourceRole);

  return (
    <div className="flex flex-col items-center">
      {handlePlugins && (
        <EditMiddleBar>
          <button className="mb-2 flex w-10 items-center justify-center border-none bg-[#E9E6DD] p-2 outline-none hover:bg-[#DCD8CB]">
            <img src={Menu} alt="" />
          </button>
        </EditMiddleBar>
      )}
      <UserProfile />
      <a
        href={import.meta.env.VITE_IDESP}
        className="mb-2 flex w-10 items-center justify-center border-none bg-[#E9E6DD] p-2 outline-none hover:bg-[#DCD8CB]"
      >
        <img src={Home} alt="home" />
      </a>
    </div>
  );
};
