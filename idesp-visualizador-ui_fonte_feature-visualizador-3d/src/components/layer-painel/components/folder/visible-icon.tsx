import { BsEye, BsFillEyeSlashFill } from "react-icons/bs";

export function VisibleIcon({ visible }: { visible: boolean }) {
  return visible ? <BsEye /> : <BsFillEyeSlashFill color="#1C1C58" />;
}
