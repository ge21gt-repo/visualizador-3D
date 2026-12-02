import { styled } from "styled-components";

export interface BoxProps {
  $background?: string;
  $position?: "absolute" | "relative" | "fixed" | "sticky" | "static";
  $flex?: number;
  $gap?: number;
  $padding?: number;
  $px?: number;
  $py?: number;
  $pt?: number;
  $pb?: number;
  $pl?: number;
  $pr?: number;
  $margin?: number;
  $mx?: number;
  $my?: number;
  $mt?: number;
  $mb?: number;
  $ml?: number;
  $mr?: number;
  $minW?: number;
  $maxW?: number | string;
  $minH?: number | string;
  $maxH?: number | string;
  $width?: number | string;
  $height?: number | string;
  $border?: string;
  $borderBottom?: string;
  $borderTop?: string;
  $borderLeft?: string;
  $borderRight?: string;
  $overflow?: string;
  $overflowX?: string;
  $overflowY?: string;
  $opacity?: number;
  $shadow?: string;
  $borderRadius?: number;
  $cursor?: string;
  $textAlign?: string;
  $fontSize?: number;
  $css?: string;
}

export const Box = styled.div<BoxProps>`
  background-color: ${({ $background }) => $background || "transparent"};
  position: ${({ $position }) => $position || "block"};
  flex: ${({ $flex }) => $flex || 1};
  gap: ${({ $gap }) => $gap || 0}px;
  padding: ${({ $padding }) => $padding || 0}px;
  ${({ $px }) => $px && `padding-left: ${$px}px;`}
  ${({ $px }) => $px && `padding-right: ${$px}px;`}
  ${({ $py }) => $py && `padding-top: ${$py}px;`}
  ${({ $py }) => $py && `padding-bottom: ${$py}px;`}
  ${({ $pt }) => $pt && `padding-top: ${$pt}px;`}
  ${({ $pb }) => $pb && `padding-bottom: ${$pb}px;`}
  ${({ $pl }) => $pl && `padding-left: ${$pl}px;`}
  ${({ $pr }) => $pr && `padding-right: ${$pr}px;`}
  margin: ${({ $margin }) => $margin || 0}px;
  ${({ $mx }) => $mx && `margin-left: ${$mx}px;`}
  ${({ $mx }) => $mx && `margin-right: ${$mx}px;`}
  ${({ $my }) => $my && `margin-top: ${$my}px;`}
  ${({ $my }) => $my && `margin-bottom: ${$my}px;`}
  ${({ $mt }) => $mt && `margin-top: ${$mt}px;`}
  ${({ $mb }) => $mb && `margin-bottom: ${$mb}px;`}
  ${({ $ml }) => $ml && `margin-left: ${$ml}px;`}
  ${({ $mr }) => $mr && `margin-right: ${$mr}px;`}
  ${({ $minW }) => $minW && `min-width: ${$minW}px;`}
  ${({ $maxW }) => $maxW && `max-width: ${typeof $maxW === "number" ? `${$maxW}px` : $maxW};`}
  ${({ $minH }) => $minH && `min-height: ${typeof $minH === "number" ? `${$minH}px` : $minH};`}
  ${({ $maxH }) => $maxH && `max-height: ${typeof $maxH === "number" ? `${$maxH}px` : $maxH};`}
  width: ${({ $width }) =>
    typeof $width === "number" ? `${$width}px` : typeof $width === "string" ? $width : "100%"};
  height: ${({ $height }) =>
    typeof $height === "number" ? `${$height}px` : typeof $height === "string" ? $height : "auto"};
  ${({ $border }) => $border && `border: ${$border};`}
  ${({ $borderBottom }) => $borderBottom && `border-bottom: ${$borderBottom};`}
  ${({ $borderTop }) => $borderTop && `border-top: ${$borderTop};`}
  ${({ $borderLeft }) => $borderLeft && `border-left: ${$borderLeft};`}
  ${({ $borderRight }) => $borderRight && `border-right: ${$borderRight};`}
  ${({ $overflow }) => $overflow && `overflow: ${$overflow};`}
  ${({ $overflowX }) => $overflowX && `overflow-x: ${$overflowX};`}
  ${({ $overflowY }) => $overflowY && `overflow-y: ${$overflowY};`}
  opacity: ${({ $opacity }) => ($opacity ? $opacity : 1)};
  ${({ $shadow }) => $shadow && $shadow};
  ${({ $borderRadius }) => $borderRadius && `border-radius: ${$borderRadius}px;`}
  ${({ $cursor }) => $cursor && $cursor}
  ${({ $textAlign }) => $textAlign && $textAlign}
  ${({ $fontSize }) => $fontSize && `font-size: ${$fontSize}px;`}
  ${({ $css }) => $css && $css}
`;
