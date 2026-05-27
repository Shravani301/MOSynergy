import React from "react";

const Label = ({
  textColor,
  backgroundColor,
  text,
  showCircle,
  textSize = "text-sm",
  borderRadius,
  fontWeight = "font-bold",
  containerPadding = "px-2 py-1",
}) => {
  const getCircleColor = (color) => {
    return color ? color.replace(/^text-/, "bg-") : "";
  };
  return (
    <div
      className={`inline-flex items-center ${containerPadding}  ${fontWeight}
         ${textSize} ${borderRadius} ${backgroundColor}`}
    >
      {showCircle && (
        <div
          className={`w-2.5 h-2.5 rounded-full mr-2 ${getCircleColor(textColor)}`}
        ></div>
      )}
      <span className={`${textColor} whitespace-nowrap`}>{text}</span>{" "}
    </div>
  );
};

export default Label;
