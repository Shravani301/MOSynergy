import React, { useState, useEffect, useRef } from "react";

const EventDescription = ({ descriptionWithLinks }) => {
  const [isExpanded, setIsExpanded] = useState(false);
  const [isTruncated, setIsTruncated] = useState(false);
  const [twoLinesHeight, setTwoLinesHeight] = useState(0);

  const textRef = useRef(null);

  useEffect(() => {
    if (textRef.current) {
      let twoLinesHeight = 0;
      let lineHeight = 0;
      let lineHeight2 = 0;
      let lineHeightOfDiv =
        Number.parseInt(getComputedStyle(textRef.current).lineHeight) ||
        Number.parseInt(getComputedStyle(textRef.current).fontSize) * 1.5;
      let twoLinesHeightDiv = lineHeightOfDiv * 2;

      const spanTags = textRef.current.getElementsByTagName("span");

      if (spanTags.length > 0) {
        const firstPTag = spanTags[0];
        const computedStyle = getComputedStyle(firstPTag);
        const fontSize = parseFloat(computedStyle.fontSize);
        lineHeight = parseFloat(computedStyle.lineHeight) || fontSize * 1.5;
      }

      if (spanTags.length > 1) {
        const secondPTag = spanTags[1];
        const computedStyle2 = getComputedStyle(secondPTag);
        const fontSize2 = parseFloat(computedStyle2.fontSize);
        lineHeight2 = parseFloat(computedStyle2.lineHeight) || fontSize2 * 1.5;
      }

      twoLinesHeight =
        lineHeight + lineHeight2 > twoLinesHeightDiv
          ? lineHeight + lineHeight2
          : twoLinesHeightDiv;

      setTwoLinesHeight(twoLinesHeight);
      const exceedsTwoLines = textRef.current.scrollHeight > twoLinesHeight;
      setIsTruncated(exceedsTwoLines);
      const tempDiv = document.createElement("div");
      tempDiv.innerHTML = descriptionWithLinks;
      setIsTruncated(exceedsTwoLines);
    }
  }, [descriptionWithLinks]);

  return (
    <div className={`event-description relative ${descriptionWithLinks !== "" ? "mt-5" : ""}`}>
      <div
        ref={textRef}
        dangerouslySetInnerHTML={{ __html: descriptionWithLinks }}
        className="text-black whitespace-normal break-words font-lato text-sm"
        style={{
          lineHeight: "inherit",
          maxHeight: !isExpanded && isTruncated ? twoLinesHeight : "none",
          overflow: !isExpanded && isTruncated ? "hidden" : "scroll",
        }}
      ></div>

      {isTruncated && (
        <button
          onClick={() => setIsExpanded(!isExpanded)}
          className={`inline-block text-black font-bold text-sm bg-white ml-1 ${isExpanded ? "" : "absolute"} bottom-0 right-1`}
        >
          {isExpanded ? "...Read Less" : "...Read More"}
        </button>
      )}
    </div>
  );
};

export default EventDescription;
