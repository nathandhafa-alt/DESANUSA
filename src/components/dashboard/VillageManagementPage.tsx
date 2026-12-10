import { DatabaseCrudPage } from "@/components/dashboard/DatabaseCrudPage";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { villageMasterCrud, villageProfileCrud } from "@/dashboard/adminCrud";

export function VillageManagementPage() {
  return (
    <Tabs defaultValue="data">
      <TabsList className="mb-4">
        <TabsTrigger value="data">Data Desa</TabsTrigger>
        <TabsTrigger value="profile">Profil Publik</TabsTrigger>
      </TabsList>
      <TabsContent value="data" className="mt-0">
        <DatabaseCrudPage config={villageMasterCrud} />
      </TabsContent>
      <TabsContent value="profile" className="mt-0">
        <DatabaseCrudPage config={villageProfileCrud} />
      </TabsContent>
    </Tabs>
  );
}
