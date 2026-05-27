import React from "react";
import { BsThreeDotsVertical } from "react-icons/bs";

const ShimmerCard = () => {
  const bg1 =
    "linear-gradient(270deg, #D9D9D9 0%, #A5A5A5 16.87%, #C4C4C4 71.33%, #C4C4C4 100%)";

  return (
    <div
      className="shadow-sm p-4 flex flex-col justify-between border
     border-gray-200 bg-white
      w-[10rem] min-w-[19rem] min-h-[12rem] mx-auto 
      rounded-lg animate-pulse"
    >
      <div className="flex justify-between items-center">
        <div
          className="h-4 w-3/4"
          style={{
            background: bg1,
          }}
        ></div>
        <div className="flex items-center gap-2">
          <BsThreeDotsVertical />
        </div>
      </div>
      <div
        className="h-4 w-2/4"
        style={{
          background: bg1,
        }}
      ></div>

      <div>
        <div
          className="flex items-center font-medium text-sm 
      text-black w-full gap-2"
        >
          <div
            className="w-4 h-4"
            style={{
              background:
                "linear-gradient(270deg, #D9D9D9 0%, #A5A5A5 16.87%, #C4C4C4 71.33%, #C4C4C4 100%)",
            }}
          ></div>
          <div className="h-4 w-1/2"></div>
          <div className="ml-auto h-6 w-16"></div>
        </div>

        <div className="flex items-center mt-2 text-sm">
          <div className="w-4 h-4 mr-2"></div>
          <div className="w-1/2 h-4"></div>
        </div>
      </div>

      <div className="flex justify-between items-center mt-2 gap-2">
        <div className="w-1/2 h-8 rounded"></div>
        <div className="w-1/2 h-8 rounded"></div>
        <div className="flex justify-end h-fit -space-x-2">
          <div className="w-8 h-8 rounded-full z-10"></div>
          <div className="w-8 h-8 rounded-full z-20"></div>
          <div className="w-8 h-8 rounded-full z-30"></div>
        </div>
      </div>
    </div>
  );
};

export default ShimmerCard;
