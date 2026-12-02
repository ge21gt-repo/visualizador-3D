import { IoMdArrowDropleft, IoMdArrowDropright } from "react-icons/io";

export function Navigation({
  page, onChange, totalItems
}: any) {
  if (totalItems <= 1 || !totalItems) return null;

  return (
    <nav className="flex justify-end items-center">
      <span className="font-bold text-neutral-600 text-center">{page + 1} de {totalItems}</span>
      <div className="flex items-center gap-2 text-lg text-Primary-600">
        <button className="p-1 hover:bg-Primary-50 rounded-md ml-2" onClick={() => onChange(page - 1)}>
          <IoMdArrowDropleft />
        </button>
        <span className="h-4 border border-neutral-500"></span>
        <button className="p-1 hover:bg-Primary-50 rounded-md" onClick={() => onChange(page + 1)}>
          <IoMdArrowDropright />
        </button>
      </div>
    </nav>
  );
}
