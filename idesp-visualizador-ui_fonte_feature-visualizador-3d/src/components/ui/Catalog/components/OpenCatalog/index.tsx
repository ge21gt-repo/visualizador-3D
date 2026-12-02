import { useCatalogS } from "../../../../../store/catalogStore";
import { Button } from "../../../button";

export function ViewCatalogPageBtn() {
  const catalog = useCatalogS();
  const catalogActive = catalog.find((item) => item.active);

  const contextUrlRedirect = catalogActive?.href;

  if (!contextUrlRedirect) return null;

  return (
    <a href={contextUrlRedirect} target="_blank" className="w-full">
      <Button className="bg-Secondary-600 hover:bg-Secondary-700 w-full px-0 py-0">
        Catálogo
      </Button>
    </a>
  );
}
