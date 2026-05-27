import React from "react";
import { FaCheck } from "react-icons/fa";

const CategoryClrPicker = ({ color, isSelected, onClick }) => {
  return (
    <div
      onClick={onClick}
      className={`w-6 h-6 flex items-center justify-center border-2 rounded-full border-primary-grey cursor-pointer ${
        isSelected ? "border-black" : ""
      }`}
    >
      <span
        className={`w-4 h-4 rounded-full ${color} flex items-center justify-center`}
      >
        {isSelected && (
          <FaCheck className="text-black text-sm font-bold" />
        )}
      </span>
    </div>
  );
};

export default CategoryClrPicker;
