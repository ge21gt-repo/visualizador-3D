import React from "react";
import { SketchPicker } from "react-color";

interface ColorPickerProps {
  color: string;
  onChange: (color: string) => void;
}

const ColorPicker: React.FC<ColorPickerProps> = ({ color, onChange }) => {
  const handleChange = (color) => {
    onChange(color.hex);
  };

  return <SketchPicker color={color} onChange={handleChange} />;
};

export default ColorPicker;
