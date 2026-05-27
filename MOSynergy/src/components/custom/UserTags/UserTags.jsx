import React from "react";
import Label from "../CustomLabel/Label";

const UserTags = ({
  icon,
  name,
  position,
  padding = "p-2",
  isBorder,
  meetingStatus,
  positionTags,
  tagWidth = "w-auto",
  tagHeight = "h-auto",
  borderRadius = "rounded-lg",
  borderColor = "border-primary-moSgrey",
  imageHeight = "h-10",
  imageWidth = "w-10",
  nameTextSize = "text-sm",
  positionTextSize = "text-xs",
  positionTextWidth,
  positionTextColor = "text-primary-moSgrey",
  labelTextColor,
  labelSecondaryColor,
  meetingStatusColor,
}) => {
  return (
    <div
      className={`${
        isBorder ? `border ${borderColor}` : ""
      } ${tagHeight} ${tagWidth} ${padding} ${borderRadius} 
      flex items-center justify-between`}
    >
      <div className="flex items-center gap-2">
        {icon && typeof icon === "string" ? (
          <div
            className={`${imageHeight} ${imageWidth} flex items-center justify-center rounded-full text-white bg-primary-moSdarkGrey font-bold`}
          >
            {icon}
          </div>
        ) : (
          <img
            className={`${imageHeight} ${imageWidth} rounded-full object-scale-down bg-no-repeat bg-center border border-primary-moSdarkGrey`}
            src={icon}
            alt={position}
          />
        )}
        <div className="flex flex-col justify-center shrink-0 leading-normal">
          <div className="flex items-center">
            <p className={`font-bold text-black ${nameTextSize}`}>{name}</p>
            {meetingStatus && (
              <p
                className={`ml-2 flex items-center ${meetingStatusColor} text-xs`}
              >
                <span className="w-1 h-1 bg-current rounded-full mr-2"></span>
                {meetingStatus}
              </p>
            )}
          </div>
          <p
            className={`${positionTextSize} ${positionTextWidth} truncate 
            ${positionTextColor} overflow-hidden whitespace-nowrap`}
          >
            {position}
          </p>
        </div>
      </div>
      {positionTags && (
        <Label
          textColor={labelTextColor}
          backgroundColor={labelSecondaryColor}
          text={positionTags}
          textSize="text-xs"
          fontWeight="font-normal"
        />
      )}
    </div>
  );
};

export default UserTags;
