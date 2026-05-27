import { React, useState } from "react";
import { GoPencil } from "react-icons/go";
import { RxCrossCircled } from "react-icons/rx";
import { IoIosArrowForward } from "react-icons/io";
import CustomPopup from "../custom/CustomPopup";
import TagsPopup from "../TagsPopup";
import CategoryClrPicker from "../custom/CategoryClrPicker/CategoryClrPicker";

const EventOptionsMenu = () => {
  const [tagsPopupOpen, setTagsPopupOpen] = useState(false);

  const handleTagsPopup = (event) => {
    setTagsPopupOpen(true);
  };

  return (
    <div className="">
      <div>
        <hr className="border-gray-300 mt-2" />
        <div className="flex items-center text-gray-700 rounded-md w-full pt-4 pb-4">
          <span className="pr-2">
            <GoPencil size="24" />
          </span>
          Modify Details
        </div>
      </div>
      <div>
        <hr className="border-gray-300 " />
        <div className="flex items-center text-gray-700 rounded-md w-full pt-4 pb-4">
          <span className="pr-2">
            <RxCrossCircled size="24" />
          </span>
          Cancel Event
        </div>
      </div>
      <div>
        <hr className="border-gray-300 " />
        <div className="flex items-center text-gray-700 rounded-md w-full pt-4 pb-4">
          <span className="pr-2">
            <CategoryClrPicker />
          </span>
          Canetgory Tag
          <span className="pl-2" onClick={handleTagsPopup}>
            <IoIosArrowForward size="20" />
          </span>
        </div>
      </div>
      {tagsPopupOpen && (
        <CustomPopup
          isOpen={tagsPopupOpen}
          onClose={() => setTagsPopupOpen(false)}
          title="SELECT TAGS"
          height="345px"
          top="20%"
          left="80%"
          transform="translate(-80%, -20%)"
          width="200px"
          textSize="text-sm text-primary-moSdarkGrey font-lato font-bold"
        >
          <TagsPopup />
        </CustomPopup>
      )}
    </div>
  );
};

export default EventOptionsMenu;
