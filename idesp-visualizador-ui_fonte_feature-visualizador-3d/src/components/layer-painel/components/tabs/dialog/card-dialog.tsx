import {
  DialogType,
  PostDislikeDialog,
  PostLikeDialog,
} from "../../../../../service/dialogs/index.service";
import { BiSolidLike, BiSolidDislike } from "react-icons/bi";

const Header = ({
  title,
  dialog,
  onClick,
}: {
  title: string;
  dialog: DialogType;
  onClick: () => void;
}) => {
  const { mutateAsync } = PostLikeDialog();
  const mutate = PostDislikeDialog();
  const handleLike = () => {
    mutateAsync(dialog?.id);
  };
  const handleDislike = () => {
    mutate.mutateAsync(dialog?.id);
  };

  return (
    <div className="mb-2 flex w-full  flex-row justify-between rounded-sm bg-zinc-300 p-2 text-sm font-semibold text-gray-800 hover:bg-zinc-400">
      <div onClick={onClick} className="w-full cursor-pointer">
        {title}
      </div>
      <div className="flex w-full justify-end">
        <div className="flex flex-row items-center align-middle">
          {dialog?.numLikes}
          <button
            className="m-0.5 rounded p-1 font-bold text-white hover:bg-gray-400"
            onClick={handleLike}
          >
            <BiSolidLike color="rgb(71 85 105 / var(--tw-bg-opacity))" />
          </button>
        </div>
        <div className="flex flex-row items-center align-middle">
          <button
            className="m-0.5  rounded p-1  font-bold text-white hover:bg-gray-400"
            onClick={handleDislike}
          >
            <BiSolidDislike color="rgb(71 85 105 / var(--tw-bg-opacity))" />
          </button>
          {dialog?.numDislikes}
        </div>
      </div>
    </div>
  );
};

export function CardDialog({
  dialog,
  onClick,
}: {
  dialog: DialogType;
  onClick: () => void;
}) {
  //const feature = JSON.parse(dialog.geoJson);

  const lastModification = new Date(dialog.lastModification);

  function formatDate(date) {
    const day = String(date.getDate()).padStart(2, "0");
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const year = date.getFullYear();
    const hours = String(date.getHours()).padStart(2, "0");
    const minutes = String(date.getMinutes()).padStart(2, "0");
    const seconds = String(date.getSeconds()).padStart(2, "0");

    return `${day}/${month}/${year}, ${hours}:${minutes}:${seconds}`;
  }

  return (
    <div className="my-1 flex min-h-20 w-full flex-col items-center justify-between rounded-sm bg-[#f5f5f5] transition-shadow duration-500 ease-in-out hover:shadow-lg">
      <Header onClick={onClick} title={dialog.title} dialog={dialog} />
      <div className="flex w-full flex-row justify-between  p-2 ">
        <div className="flex  flex-col text-xs">
          <div>Autor: {dialog.autor}</div>
          <div>Email: {dialog.email}</div>
        </div>
        <div className=" text-xs">
          Criado em: {formatDate(lastModification)}
        </div>
      </div>
      <div
        className="m-2 w-full p-2 text-left text-xs"
        dangerouslySetInnerHTML={{ __html: dialog.description }}
      ></div>
    </div>
  );
}
