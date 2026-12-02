import { Annotations } from "./annotations";
import { Annotation } from "./annotations/create-edit";
import { IconsSelector } from "./annotations/create-edit/icons-selector";
import { TabsBoard } from "./camadas";
import { Dialogs } from "./dialog";
import { Dialog } from "./dialog/create-edit";
import { IconsSelecto } from "./dialog/create-edit/icons-selector";
import { StylingBoard } from "./styling";

export { StylingBoard };
export { TabsBoard };
export { Annotations };
export { Annotation };
export { IconsSelector };
export { IconsSelecto };

export default [
  TabsBoard,
  StylingBoard,
  Annotations,
  Annotation,
  IconsSelector,
  IconsSelecto,
  Dialogs,
  Dialog,
];
