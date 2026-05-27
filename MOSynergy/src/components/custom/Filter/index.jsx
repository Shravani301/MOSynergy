import React from "react";
import CategoryClrPicker from "../CategoryClrPicker/CategoryClrPicker";
import TagsClrPicker from "../TagsClrPicker/TagsClrPicker";
import { FaCheck } from "react-icons/fa6";

const Filter = ({
  mainColor,
  filterName,
  isChecked = false,
  onCheckChange,
  secondaryColor,
}) => {
  return (
    <div className="flex justify-center items-center">
      {mainColor && !secondaryColor && (
        <div className="flex-1 me-3" style={{ flexBasis: "10%" }}>
          <CategoryClrPicker color={mainColor} />
        </div>
      )}
      {mainColor && secondaryColor && (
        <div className="flex-1 me-3" style={{ flexBasis: "10%" }}>
          <TagsClrPicker outerColor={secondaryColor} innerColor={mainColor} />
        </div>
      )}
      <p
        className={`text-base ${mainColor ? "flex-8" : "flex-9"}
        ${isChecked ? "text-bold" : "text-primary-moSgrey"} 
        `}
        style={{ flexBasis: mainColor ? "80%" : "90%" }}
      >
        {filterName}
      </p>
      <div
        className="flex-1 relative flex items-center justify-center"
        style={{ flexBasis: "10%" }}
      >
        <input
          type="checkbox"
          className="w-5 h-5 border-2 border-moSdarkGrey rounded appearance-none bg-white checked:bg-black checked:border-transparent checked:ring-0 focus:ring-0"
          onChange={() => onCheckChange(!isChecked)}
          checked={isChecked}
        />
        <div
          className={`absolute inset-0 flex items-center justify-center text-white ${
            isChecked ? "opacity-100" : "opacity-0"
          }`}
        >
          <FaCheck className="text-sm" />
        </div>
      </div>
    </div>
  );
};

export default Filter;
