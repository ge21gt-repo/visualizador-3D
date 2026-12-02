import Users from "./users";
import Groups from "./groups";
import { useKc } from "../../service/auth/useKc";
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "../../components/ui/tabs";
import { Header } from "../../components/header";

export function Accounts() {
  const { hasResourceRole } = useKc();

  return (
    <>
      <Header />
      <Tabs className="container mb-8 mt-8" defaultValue="users">
        <div className="flex w-full justify-start overflow-x-auto">
          <TabsList className="h-fit w-fit flex-wrap border-0">
            <TabsTrigger key={2} value={"users"} className="mx-2 ">
              Gerenciar Usuários
            </TabsTrigger>

            <TabsTrigger key={1} value={"groups"} className="mx-2 ">
              Gerenciar Grupos
            </TabsTrigger>
          </TabsList>
        </div>
        {hasResourceRole("I_CONTAS_GERENCIAR_USUARIOS") && (
          <TabsContent value="users">
            <Users />
          </TabsContent>
        )}
        {hasResourceRole("I_CONTAS_GERENCIAR_GRUPOS") && (
          <TabsContent value="groups">
            <Groups />
          </TabsContent>
        )}
      </Tabs>
    </>
  );
}
