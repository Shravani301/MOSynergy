import React from "react";
import { ICONS } from "../../../constants/icons";

const CustomCheckbox = ({
  label,
  borderColor = "border-primary-moSdarkGrey",
  checkColor = "#fff",
  checkedBgColor = "bg-black",
  onChange,
  checked = false,
}) => {
  return (
    <label
      className="flex items-center gap-2 cursor-pointer select-none"
      onClick={(e) => {
        e.stopPropagation();
        onChange(!checked);
      }}
    >
      <div
        className={`relative w-4 h-4 rounded flex items-center justify-center ${
          checked ? checkedBgColor : `${borderColor} bg-transparent border`
        }`}
      >
        {checked && (
          <ICONS.RIGHTMARK className="w-2 h-2" style={{ color: checkColor }} />
        )}
      </div>
      {label && (
        <span className="text-sm font-medium text-gray-700">{label}</span>
      )}
    </label>
  );
};

export default CustomCheckbox;
