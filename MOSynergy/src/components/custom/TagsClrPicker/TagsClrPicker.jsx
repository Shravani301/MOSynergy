import React from "react";

const TagsClrPicker = ({ priority = null, outerColor = null, innerColor = null }) => {
  const getPriorityColors = (priority) => {
    switch (priority) {
      case 1:
        return {
          outerColor: "bg-[theme(colors.primary.moSlightRed)]",
          innerColor: "bg-[theme(colors.primary.moSred)]",
        };
      case 2:
        return {
          outerColor: "bg-[theme(colors.primary.moSLightOrange)]",
          innerColor: "bg-[theme(colors.primary.moOrange)]",
        };
      case 3:
        return {
          outerColor: "bg-[theme(colors.primary.moSlightGreen)]",
          innerColor: "bg-[theme(colors.primary.moSgreen)]",
        };
      case 0:
      default:
        return {
          outerColor: "bg-transparent",
          innerColor: "bg-transparent",
        };
    }
  };

  const colors = priority !== null ? getPriorityColors(priority) : { outerColor, innerColor };

  const finalOuterColor = colors.outerColor || "bg-gray-300";
  const finalInnerColor = colors.innerColor || "bg-gray-500";

  return (
    <div
      className={`w-5 h-5 flex items-center justify-center rounded-full ${finalOuterColor} cursor-pointer relative`}
    >
      <span
        className={`w-2 h-2 rounded-full ${finalInnerColor} absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2`}
      ></span>
    </div>
  );
};

export default TagsClrPicker;
