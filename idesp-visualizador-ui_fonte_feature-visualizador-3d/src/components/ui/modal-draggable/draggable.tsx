import {
  BorderOutlined,
  CloseOutlined,
  ColumnHeightOutlined,
  MinusOutlined,
  SwitcherOutlined
} from "@ant-design/icons";
import { Button, Typography } from "antd";
import {
  CSSProperties,
  PropsWithChildren,
  useEffect,
  useState
} from "react";
import Draggable, { DraggableProps } from "react-draggable";
import { Stack } from "../Stack";
import { cn } from "../../../utils/cn";

interface ModalDraggableProps {
  open: boolean;
  closable?: boolean;
  hideFullscreen?: boolean;
  hideMinimize?: boolean;
  rtl?: boolean;
  title?: string;
  invalidateKeyToRefresh?: string[];
  draggableProps?: Partial<DraggableProps>;
  contentStyle?: CSSProperties;
  onClose: () => void;
  onFullscreen?: (isFullscreen: boolean) => void;
  size?: { width: number; height: number };
}

const { Text } = Typography;

export const ModalDraggable = ({
  open,
  draggableProps,
  hideFullscreen,
  hideMinimize,
  rtl,
  title,
  children,
  closable,
  contentStyle,
  onClose,
  onFullscreen,
  size
}: ModalDraggableProps & PropsWithChildren) => {
  const [isDraggable, setIsDraggable] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [isMinimize, setIsMinimize] = useState(false);
  const [fullscreenClosed, setFullscreenClosed] = useState(false);

  const handleChangeFullscreen = () => {
    setIsFullscreen(!isFullscreen);
    onFullscreen && onFullscreen(!isFullscreen);
    if (isFullscreen) setFullscreenClosed(true);
  };

  const handleChangeMinimize = () => {
    setIsMinimize(!isMinimize);
  };

  useEffect(() => {
    if (fullscreenClosed) setFullscreenClosed(false);
  }, [fullscreenClosed]);

  const noMinimized = isMinimize ? window.innerHeight - 60 : 0;

  const [position, setPos] = useState({ x: 0, y: 0 });

  if (!open) return null;

  return (
    <Draggable
      disabled={!isDraggable || isMinimize}
      bounds="parent"
      onDrag={(e, data) => {
        setPos({ x: data.x, y: data.y });
      }}
      position={
        isFullscreen
          ? { x: 0, y: noMinimized ?? 0 }
          : fullscreenClosed
            ? draggableProps?.defaultPosition
            : isMinimize
              ? { x: 60, y: window.innerHeight - 60 }
              : position
      }
      {...draggableProps}
    >
      <div
        style={{
          display: open ? "block" : "none",
          position: "absolute",
          overflow: "auto",
          backgroundColor: "#fff",
          border: "1px solid #e5e5e5",
          boxShadow:
            "0 1px 2px rgba(60,64,67,0.3), 0 1px 3px 1px rgba(60,64,67,0.15)",
          borderRadius: isFullscreen ? 0 : 4,
          maxWidth: isFullscreen ? "100%" : undefined,
          maxHeight: isFullscreen && !isMinimize ? "100%" : undefined,
          width: isFullscreen
            ? "100%"
            : isMinimize
              ? "30%"
              : size?.width ?? "60%",
          height: isFullscreen && !isMinimize ? size?.width ?? "100%" : "auto",
          zIndex: 49,
          right: rtl ? 0 : undefined
        }}
      >
        <Stack
          $gap={4}
          $justify="space-between"
          $padding={16}
          $background="#fff"
          className="sticky top-0 z-50"
          style={{ flex: 0 }}
          onMouseEnter={() => setIsDraggable(true)}
          onMouseLeave={() => setIsDraggable(false)}
          onMouseUp={() => setIsDraggable(false)}
        >
          {title && <Text strong>{title}</Text>}
          <div className="flex gap-4">
            {!hideMinimize && (
              <Button
                title={isMinimize ? "Expandir conteúdo" : "Minimizar conteúdo"}
                type="text"
                size="small"
                onClick={handleChangeMinimize}
                className={cn(
                  "",
                  isMinimize && "bg-Secondary-600 text-Secondary-50"
                )}
                icon={
                  isMinimize ? (
                    <ColumnHeightOutlined style={{ fontSize: 16 }} />
                  ) : (
                    <MinusOutlined style={{ fontSize: 16 }} />
                  )
                }
              />
            )}
            {!hideFullscreen && (
              <Button
                title={isFullscreen ? "Sair do modo tela cheia" : "Tela cheia"}
                type="text"
                size="small"
                onClick={handleChangeFullscreen}
                className={cn(
                  "",
                  isFullscreen && "bg-Secondary-600 text-Secondary-50"
                )}
                icon={
                  isFullscreen ? (
                    <SwitcherOutlined style={{ fontSize: 16 }} />
                  ) : (
                    <BorderOutlined style={{ fontSize: 16 }} />
                  )
                }
              />
            )}

            {closable && (
              <Button
                title="Fechar"
                type="text"
                size="small"
                onClick={onClose}
                icon={<CloseOutlined style={{ fontSize: 16 }} />}
              />
            )}
          </div>
        </Stack>
        <div
          style={{
            ...contentStyle,
            overflow: "auto",
            height: isMinimize ? 0 : "90%"
          }}
        >
          {children}
        </div>
      </div>
    </Draggable>
  );
};
