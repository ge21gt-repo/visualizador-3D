import { IoMdClose } from "react-icons/io";
import { HiOutlineAnnotation } from "react-icons/hi";
import { usePainel } from "../../../hook";
import { Annotations, FORM_ANNOTATIONS_BASE_KEY } from ".";
import { useLocation, useNavigate } from "react-router-dom";
import { uriBuilderByLocation } from "../../../../../utils/cn";
import { useFormContext } from "react-hook-form";

export function Header() {
  const form = useFormContext();
  const { toggle } = usePainel();
  const navigate = useNavigate();
  const location = useLocation();
  return (
    <div className="h-[50px] flex justify-between items-center p-2">
      <HiOutlineAnnotation size={24} />
      <p>Anotações</p>
      <div
        className="p-1 bg-Primary-50 rounded cursor-pointer"
        onClick={() => {
          navigate(uriBuilderByLocation(location, { annotationId: null }));
          toggle(Annotations.displayName);
          form.setValue(FORM_ANNOTATIONS_BASE_KEY, null);
        }}
      >
        <IoMdClose size={24} />
      </div>
    </div>
  );
}
