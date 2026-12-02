"use client";
import * as React from "react";
import * as DialogPrimitive from "@radix-ui/react-dialog";
import { X } from "lucide-react";
import Draggable from "react-draggable";
import { useCatalogActions, usePageItens } from "../../../store/catalogStore";
import { cn } from "../../../utils/cn";
import debounce from "debounce";
import { useFormContext } from "react-hook-form";

const Dialog = DialogPrimitive.Root;

const DialogTrigger = DialogPrimitive.Trigger;

const DialogPortal = DialogPrimitive.Portal;

const DialogClose = DialogPrimitive.Close;

const DialogOverlay = React.forwardRef<
  React.ElementRef<typeof DialogPrimitive.Overlay>,
  React.ComponentPropsWithoutRef<typeof DialogPrimitive.Overlay>
>(({ className, ...props }, ref) => (
  <DialogPrimitive.Overlay
    ref={ref}
    style={{ zIndex: 900 }}
    className={cn(
      "  data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0",
      className
    )}
    {...props}
  />
));
DialogOverlay.displayName = DialogPrimitive.Overlay.displayName;

type DialogContentProps = React.ComponentPropsWithoutRef<
  typeof DialogPrimitive.Content
> & {
  noDrag?: boolean;
  noClose?: boolean;
};

const DialogContent = React.forwardRef<
  React.ElementRef<typeof DialogPrimitive.Content>,
  DialogContentProps
>(({ className, children, noDrag, noClose, ...props }, ref) => {
  const form = useFormContext();

  const isHome = form.watch("sideBar.withoutLateral")

  const { setPageItens } = useCatalogActions();
  const pageItens = usePageItens();
  const [position, setPosition] = React.useState({ x: 0, y: 0 });

  const handleDrag = (_: any, data: any) => {
    const newX = position.x + data.deltaX;
    const newY = position.y + data.deltaY;

    if (newX < 0 || newY < 0) return;

    setPosition({
      x: newX,
      y: newY
    });
  };

  const [windowDimensions, setWindowDimensions] = React.useState({
    width: window.innerWidth,
    height: window.innerHeight
  });

  React.useEffect(() => {
    const handleResize = () => {
      setWindowDimensions({
        width: window.innerWidth,
        height: window.innerHeight
      });
    };

    window.addEventListener("resize", debounce(handleResize, 500));

    // Clean up the event listener when the component is unmounted
    return () => {
      window.removeEventListener("resize", debounce(handleResize, 500));
    };
  }, []);

  const calculatedPageItens = React.useMemo(() => {
    if (windowDimensions.height <= 590) {
      return 1;
    } else if (windowDimensions.height <= 740) {
      return 2;
    } else if (windowDimensions.height <= 890) {
      return 3;
    } else if (windowDimensions.height <= 1024) {
      return 4;
    } else {
      return 5;
    }
  }, [windowDimensions.height]);

  const setNewPageItens = React.useCallback(debounce(() => {
    if (calculatedPageItens !== pageItens) {
      setPageItens(calculatedPageItens);
    }
  }, 500), [calculatedPageItens, pageItens]);

  React.useEffect(setNewPageItens, [windowDimensions.height, setNewPageItens]);
  // Update the dimensions when the window is resized

  return (
    <DialogPortal>
      <DialogOverlay />
      <div className={cn("absolute", noClose ? "left-24" : "left-16", isHome ? "top-2 left-2" : "top-16")}>
        <Draggable onDrag={handleDrag} disabled={noDrag} position={position}>
          <DialogPrimitive.Content
            ref={ref}
            className={cn(
              "grid  translate-x-[-50%] translate-y-[-50%] gap-4 rounded-xl border bg-background p-6 shadow-lg ",
              className
            )}
            {...props}
          >
            {children}
            {!noClose && (
              <DialogPrimitive.Close className="absolute right-4 top-4 rounded-sm opacity-70 ring-offset-background transition-opacity hover:opacity-100 focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2  data-[state=open]:bg-accent data-[state=open]:text-muted-foreground">
                <X className="h-4 w-4" />
                <span className="sr-only">Close</span>
              </DialogPrimitive.Close>
            )}
          </DialogPrimitive.Content>
        </Draggable>
      </div>
    </DialogPortal>
  );
});
DialogContent.displayName = DialogPrimitive.Content.displayName;

const DialogHeader = ({
  className,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) => (
  <div
    className={cn(
      "flex flex-row space-y-1.5 text-center sm:text-left",
      className
    )}
    {...props}
  >
    {props.children}
  </div>
);
DialogHeader.displayName = "DialogHeader";

const DialogFooter = ({
  className,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) => (
  <div
    className={cn(
      "flex flex-col-reverse sm:flex-row sm:justify-end sm:space-x-2",
      className
    )}
    {...props}
  />
);
DialogFooter.displayName = "DialogFooter";

const DialogTitle = React.forwardRef<
  React.ElementRef<typeof DialogPrimitive.Title>,
  React.ComponentPropsWithoutRef<typeof DialogPrimitive.Title>
>(({ className, ...props }, ref) => (
  <DialogPrimitive.Title
    ref={ref}
    className={cn(
      "text-lg font-semibold leading-none tracking-tight",
      className
    )}
    {...props}
  />
));
DialogTitle.displayName = DialogPrimitive.Title.displayName;

const DialogDescription = React.forwardRef<
  React.ElementRef<typeof DialogPrimitive.Description>,
  React.ComponentPropsWithoutRef<typeof DialogPrimitive.Description>
>(({ className, ...props }, ref) => (
  <DialogPrimitive.Description
    ref={ref}
    className={cn("text-sm text-muted-foreground", className)}
    {...props}
  />
));
DialogDescription.displayName = DialogPrimitive.Description.displayName;

export {
  Dialog,
  DialogPortal,
  DialogOverlay,
  DialogClose,
  DialogTrigger,
  DialogContent,
  DialogHeader,
  DialogFooter,
  DialogTitle,
  DialogDescription
};
