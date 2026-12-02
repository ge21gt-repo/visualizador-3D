/* eslint-disable @typescript-eslint/no-explicit-any */
import * as React from "react";
import { RxEyeOpen, RxEyeClosed } from "react-icons/rx";
import { cn } from "../../../utils/cn";
import { Label } from "../label";

export interface InputProps
  extends Omit<React.InputHTMLAttributes<HTMLInputElement>, "value"> {
  helperText?: React.ReactNode;
  icon?: React.ReactNode;
  label?: React.ReactNode;
  value?: any;
}

const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ className, type, helperText, label, ...props }, ref) => {
    const [inputType, setInputType] = React.useState(type);

    const togglePasswordVisibility = () => {
      setInputType((prevType) =>
        prevType === "password" ? "text" : "password",
      );
    };

    return (
      <>
        {label && (
          <Label>{label}</Label>
        )}
        <div className="relative">
          <input
            type={inputType}
            className={cn(
              "relative flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground  focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-50",
              className,
            )}
            ref={ref}
            {...props}
          />
          {type === "password" && (
            <button
              type="button"
              onClick={togglePasswordVisibility}
              className="absolute inset-y-0 right-0 flex items-center px-3 text-sm"
            >
              {inputType === "password" ? <RxEyeClosed /> : <RxEyeOpen />}
            </button>
          )}
          {props?.icon}
        </div>
        {helperText && (
          <p className="text-[0.8rem] text-muted-foreground">{helperText}</p>
        )}
      </>
    );
  },
);
Input.displayName = "Input";

export { Input };
