import React, { useState, useRef, useEffect,forwardRef } from "react";

const CustomInputField = forwardRef(({
  placeholder = "Enter text...",
  width = "368px",
  height = "auto",
  minHeight,
  maxHeight,
  borderRadius = "12px",
  borderColor = "border-gray-300",
  backgroundColor = "bg-white",
  textColor = "text-black",
  gap = "gap-0",
  borderStyle = "rounded-md",
  onChange,
  value: propValue = "",
  additionalClasses = "",
  valueStyles = "",
  disabled,
  onKeyDown,
  autoFocus = false,
},ref) => {
  const [value, setValue] = useState(propValue);
  const internalRef = useRef(null);
  const textareaRef = ref || internalRef;

  const handleChange = (e) => {
    const newValue = e.target.value;
    setValue(newValue);
    if (onChange) {
      onChange(newValue);
    }
  };

  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = "auto";

      const scrollHeight = textareaRef.current.scrollHeight;

      if (height === "auto") {
        let newHeight = scrollHeight;

        if (minHeight) {
          newHeight = Math.max(newHeight, parseInt(minHeight));
        }

        if (maxHeight) {
          newHeight = Math.min(newHeight, parseInt(maxHeight));
        }

        textareaRef.current.style.height = `${newHeight}px`;
      } else {
        textareaRef.current.style.height = height;
      }
    }
  }, [value, height, minHeight, maxHeight,textareaRef]);

  useEffect(() => {
    if (autoFocus && textareaRef.current && !disabled) {
      textareaRef.current.focus();
    }
  }, [disabled, autoFocus, textareaRef]);
  
  return (
    <textarea
      ref={textareaRef}
      className={`resize-none placeholder-center outline-none p-2 w-full overflow-y-auto ${
        value ? valueStyles : ""
      } ${backgroundColor} ${borderColor} ${textColor} ${gap} border-${borderStyle} ${additionalClasses}`}
      style={{
        width: width,
        borderRadius: borderRadius,
        height: height === "auto" ? undefined : height,
        minHeight: minHeight,
        maxHeight: maxHeight,
      }}
      placeholder={placeholder}
      disabled={disabled}
      value={value}
      onChange={handleChange}
      onKeyDown={onKeyDown}
    />
  );
});

export default CustomInputField;
