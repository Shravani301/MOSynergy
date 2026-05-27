import React from "react";
import { getPriorityColors } from "../../../utils/Colors";

const WeekEventsCard = ({
  description,
  handleClickEventsCard,
  title,
  eventType,
  status,
  categoryColor,
}) => {
   const priorityColors = getPriorityColors(categoryColor);
  
   const finalBorderColor =
   status === "Cancelled" ? "border-primary-moSgrey" : priorityColors.border;
  const finalBackground =
   status === "Cancelled" ? "bg-primary-mogrey" : priorityColors.background;
  
   const strikeThrough = status === "Cancelled" ? "line-through" : "";

  return (
    <div
    onClick={handleClickEventsCard}
    className={`cursor-pointer break-words text-wrap border 
      mx-auto shadow-lg rounded-lg p-4  m-2 
      min-w-[10rem] min-h-[5.25rem] max-h-auto max-w-[9rem]
      ${finalBackground} ${finalBorderColor} ${finalBackground || "bg-white"}`}
  >
    <span className={`text-sm font-bold ${strikeThrough}`}>{title}</span>
    <p className={`text-sm ${strikeThrough}`}>{description}</p>
  </div>
  
  );
};

export default WeekEventsCard;
