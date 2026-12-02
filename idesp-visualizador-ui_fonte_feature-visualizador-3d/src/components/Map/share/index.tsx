import { FaRegCopy } from "react-icons/fa";
import { RxShare1 } from "react-icons/rx";
import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTrigger
} from "../../ui/ui/dialog";
import { QRCode, Tabs, Tooltip, message } from "antd";
import type { TabsProps } from "antd";
import { ShareSocial } from "react-share-social";

export const Share = () => {
  const [messageApi, contextHolder] = message.useMessage();
  const currentURL = window.location.href;
  
  const copyToClipboard = async () => {
    try {
      await navigator.clipboard.writeText(currentURL);
      messageApi.success('Link copiado com sucesso!');
    } catch (error) {
      messageApi.error('Erro ao copiar o link');
    }
  };

  const Link = () => (
    <div className="">
      <div className="flex flex-row justify-between pb-[10px]">
        <div className="text-xl">Via link direto</div>
        <button
          title="Copiar link"
          onClick={copyToClipboard}
          className="p-1 hover:scale-105 cursor-pointer rounded-sm border border-slate-400 bg-white hover:border-slate-600 shadow-sm hover:shadow-md transition-all duration-200"
        >
          <FaRegCopy className="h-5 w-5 text-slate-600" />
        </button>
      </div>
      <div className="mb-2">
        <input
          id="current-url"
          className="mt-1 block w-full rounded-md border border-gray-300 bg-[#f2f2f2] p-2 focus:outline-none"
          value={currentURL}
          readOnly
        />
      </div>
      <div className="flex flex-col gap-2 text-center">
        <div className="text-xl">QR code</div>
        <div className="flex w-full flex-row justify-center text-center">
          <QRCode value={currentURL} size={150} />
        </div>
      </div>
    </div>
  );

  const style = {
    root: {
      width: "300px",
      borderRadius: 3,
      border: 0,
      boxShadow: "0 3px 5px 2px rgba(255, 255, 255, .3)",
      color: "white"
    },
    copyContainer: {
      border: "1px solid blue",
      background: "rgb(0,0,0,0.7)"
    },
    title: {
      color: "aquamarine",
      fontStyle: "italic"
    }
  };

  const Social = () => (
    <div>
      <div className="m-1 text-center text-lg">Em sua rede social favorita</div>
      <div className="m-3">
        <ShareSocial
          style={style}
          url={currentURL}
          socialTypes={["facebook", "twitter", "linkedin"]}
        />
      </div>
    </div>
  );

  const items: TabsProps["items"] = [
    {
      key: "1",
      label: "Link",
      children: <Link />
    },
    {
      key: "2",
      label: "Social",
      children: <Social />
    }
  ];

  return (
    <>
      {contextHolder}
      <Dialog modal={false}>
        <DialogTrigger className="mb-2 flex justify-center rounded-md border-none bg-[#E9E6DD] p-1 outline-none hover:bg-[#DCD8CB]">
          <Tooltip title="Compartilhar" placement="right">
            <button className="">
              <RxShare1 size={20} color="gray" />
            </button>
          </Tooltip>
        </DialogTrigger>
        <DialogContent
          className="w-[400px] bg-Secondary-25"
          onInteractOutside={(e) => {
            e.preventDefault();
          }}
        >
          <DialogHeader>
            <div className="w-2 bg-[#ED5B5B]"></div>
            <div className="mx-2 text-lg text-Neutral-700">Compartilhamento</div>
            <hr />
          </DialogHeader>
          <Tabs defaultActiveKey="1" items={items} />
        </DialogContent>
      </Dialog>
    </>
  );
};