import { styled } from "styled-components";
import { Box, BoxProps } from "../Box";

interface StackProps extends BoxProps {
  $align?: "start" | "end" | "center" | "baseline" | "stretch";
  $justify?: "start" | "end" | "center" | "space-between" | "space-around";
  $direction?: "row" | "column";
  $flexWrap?: boolean;
}

export const Stack = styled(Box)<StackProps>`
  width: 100%;
  display: flex;
  flex-direction: ${({ $direction }) => $direction || "row"};
  align-items: ${({ $align }) => $align || "center"};
  justify-content: ${({ $justify }) => $justify || "start"};
  ${({ $flexWrap }) => ($flexWrap ? "flex-wrap: wrap;" : "")}
`;
