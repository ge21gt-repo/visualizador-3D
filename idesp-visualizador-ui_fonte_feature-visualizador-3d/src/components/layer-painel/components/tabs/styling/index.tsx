import { FC, useState } from "react";
import { Header } from "./header";
import { useFormContext } from "react-hook-form";
import { CHANGE_STYLE } from "./constants/steps";
import Components from "./components";
import { Slot } from "@radix-ui/react-slot";

export const STYLING_KEY = "STYLING_KEY";

export function StylingBoard() {
  const [step, setStep] = useState(CHANGE_STYLE);
  const { watch } = useFormContext();

  const stylingId = watch(STYLING_KEY);

  const Component = (Components.find((c) => c.displayName === step) ??
    Slot) as FC<{ stylingId: string; setStep: (step: string) => void }>;

  return (
    <div
      className="flex w-full h-full flex-col gap-3 py-4 text-Primary-600"
    >
      <Header step={step} changeStep={setStep} />
      <Component stylingId={stylingId} setStep={setStep} />
    </div>
  );
}

StylingBoard.displayName = "StylingBoard";
