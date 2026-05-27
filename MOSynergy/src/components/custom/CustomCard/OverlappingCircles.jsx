import React from "react";
import userImage from '../../../assets/userImage.png';
import userImage2 from '../../../assets/userImage2.png';
import userImage3 from '../../../assets/userImage3.png';

const OverlappingCircles = () => {
  const circleStyle = `w-9 h-9 rounded-full absolute`;

  return (
    <div className="relative" style={{ width: "64px", height: "32px" }}>
      <div className={`${circleStyle}`} style={{ left: "0px", zIndex: 1 }}>
        <img
          src={userImage3}
          alt="Circle 3"
          className="w-full h-full rounded-full"
        />
      </div>

      <div className={`${circleStyle}`} style={{ left: "16px", zIndex: 2 }}>
        <img
          src={userImage}
          alt="Circle 2"
          className="w-full h-full rounded-full"
        />
      </div>

      <div className="relative" style={{ left: "32px", zIndex: 3 }}>
        <div className={`${circleStyle}`}>
          <img
            src={userImage2}
            alt="Circle 1"
            className="w-full h-full rounded-full"
          />
        </div>
        <div
          className="absolute left-1/4 top-2.5 transform font-bold font-lato -translate-x-1/2 text-xs font-bold text-black"
        >
          35+
        </div>
      </div>
    </div>
  );
};

export default OverlappingCircles;
