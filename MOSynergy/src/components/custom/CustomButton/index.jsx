import React from "react";

const CustomButton = ({
  handleClick,
  label,
  btnWidth = "w-[8.5rem]",
  btnHeight = "h-10",
  btnPadding = "px-2 py-1",
  btnBorderRadius = "rounded-lg",
  icon: Icon,
  iconHeight = "h-6",
  iconWidth = "w-6",
  iconPosition = "left",
  disabled = false,
  bgClr = "bg-black",
  txtClr = "text-white",
  textSize = "text-3.5",
  fontWeight = "font-normal",
  borderColor,
  margin,
  cursor = "cursor-pointer"
}) => {
  return (
    <button
      onClick={(e) => {
        e.stopPropagation();
        handleClick();
      }}
      className={`font-lato flex items-center justify-center ${margin}
      ${btnPadding} ${btnBorderRadius} ${bgClr} 
      ${txtClr} ${fontWeight} ${textSize} 
      ${borderColor ? `border ${borderColor}` : ""} 
      ${Icon ? "gap-2" : ""} ${btnWidth} ${btnHeight}
      ${disabled ? "opacity-50 cursor-not-allowed" : cursor}`}
    >
      {Icon && iconPosition === "left" && (
        <Icon className={`${iconWidth} ${iconHeight}`} />
      )}
      {label && <span className="truncate whitespace-nowrap">{label}</span>}
      {Icon && iconPosition === "right" && (
        <Icon className={`${iconWidth} ${iconHeight}`} />
      )}
    </button>
    
  );
};

export default CustomButton;
