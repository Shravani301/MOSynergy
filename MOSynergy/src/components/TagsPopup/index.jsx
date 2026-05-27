import React from "react";
import CategoryClrPicker from "../custom/CategoryClrPicker/CategoryClrPicker";
import { Category } from "../../constants/sample";

const TagsPopup = () => {
  return (
    <div>
     <hr className="border-gray-300 mt-2" />
      {Category?.map((item, index) => (
        <div key={index} className="flex items-center space-x-2 pt-2 pb-2">
          <CategoryClrPicker color={item?.color} />
          <p className="text-gray-700">{item?.label}</p>
        </div>
      ))}
    </div>
  );
};

export default TagsPopup;
