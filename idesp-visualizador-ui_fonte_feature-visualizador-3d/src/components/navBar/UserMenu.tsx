import * as DropdownMenuC from "@radix-ui/react-dropdown-menu";
import "./styles.css";

import { useKc } from "../../service/auth/useKc";
import { BASE_PATH } from "../../constants/base-path";
import { Button } from "../ui/button";

function DropdownMenu() {
  const kc = useKc();
  const session = kc.getTokenParsed();

  return (
    <DropdownMenuC.Root>
      <DropdownMenuC.Trigger
        asChild
        title={session?.name ?? ""}
        className="cursor-pointer"
      >
        <button className="IconButton" aria-label="Customise options">
          {session?.name?.charAt(0) ?? "U"}
        </button>
      </DropdownMenuC.Trigger>

      <DropdownMenuC.Portal>
        <DropdownMenuC.Content className="DropdownMenuContent" sideOffset={5}>
          <DropdownMenuC.Item className="DropdownMenuItem">
            {session?.email ?? ""}
          </DropdownMenuC.Item>
          <DropdownMenuC.Separator className="DropdownMenuSeparator" />
          {kc.getUserSub() && (
            <>
              <DropdownMenuC.Item className="DropdownMenuItem" asChild>
                <a href={`${BASE_PATH}/user/roles/${kc.getUserSub()}`}>Perfil</a>
              </DropdownMenuC.Item>
              <DropdownMenuC.Separator className="DropdownMenuSeparator" />
            </>
          )}
          <DropdownMenuC.Item className="DropdownMenuItem">
            <Button
              variant={"outline"}
              size={"sm"}
              onClick={() => {
                kc.doLogout();
              }}
            >
              Sair
            </Button>
          </DropdownMenuC.Item>
          <DropdownMenuC.Separator className="DropdownMenuSeparator" />
          <DropdownMenuC.Arrow className="DropdownMenuArrow" />
        </DropdownMenuC.Content>
      </DropdownMenuC.Portal>
    </DropdownMenuC.Root>
  );
}

export default DropdownMenu;
