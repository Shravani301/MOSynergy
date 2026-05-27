import React, { useMemo, useCallback, useRef, useState } from "react";
import JoditEditor from "jodit-react";
import { useDispatch } from "react-redux";
import { uploadAttachments } from "../../redux/slices/UploadDocumentSlice";
import { FaRegTrashCan } from "react-icons/fa6";

const generateOutlookHtml = (bodyContent) => {
  return `<!DOCTYPE html>
  <html lang="en">
  <head>
      <meta charset="UTF-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
  </head>
  <body>
      ${bodyContent}
  </body>
  </html>`;
};

const sanitizeAndConvertToHtml = (content) => {
  const parser = new DOMParser();
  const doc = parser.parseFromString(content, "text/html");
  return doc.documentElement.outerHTML;
};

const extractBodyContent = (htmlContent) => {
  if (!htmlContent) return "";

  const bodyMatch = htmlContent.match(/<body[^>]*>([\s\S]*?)<\/body>/i);
  return bodyMatch ? bodyMatch[1].trim() : htmlContent;
};

export default function JoditTextEditor({
  value,
  onChange,
  placeholder,
  originalValue,
  setIsDescriptionChanged,
  width,
}) {
  const editor = useRef(null);
  const dispatch = useDispatch();
  const [uploadedFiles, setUploadedFiles] = useState([]);
  const [isProcessing, setIsProcessing] = useState(false);

  const sanitizedValue = useMemo(() => extractBodyContent(value), [value]);
  const config = useMemo(
    () => ({
      readonly: false,
      placeholder: placeholder || "Start typing...",
      buttons: [
        "bold",
        "italic",
        "underline",
        "strikethrough",
        "|",
        "ul",
        "ol",
        "outdent",
        "indent",
        "|",
        "superscript",
        "subscript",
        "|",
        "font",
        "fontsize",
        "brush",
        "|",
        "image",
        "table",
        "link",
        "|",
        "align",
        "undo",
        "redo",
        "|",
        "hr",
        "fullsize",
      ],
      toolbarSticky: false,
      beautifyHTML: false,
      allowTags: "*",
      editHTMLDocumentMode: true,
      defaultLinkTarget: "_blank",
      cleanHTML: {
        removeEmptyElements: false,
        fillEmptyParagraph: false,
        removeSpans: false,
        removeAttributes: false,
      },
      pasteHTML: true,
      pasteFromWordProcessCSS: true,
      toolbarAdaptive: false,
      toolbarButtonSize: "small",
      askBeforePasteHTML: false,
      table: {
        defaultBorderWidth: 1,
        defaultBorderColor: "#ccc",
        defaultCellBorderColor: "#ccc",
        defaultCellPadding: 5,
        style: {
          borderCollapse: "collapse",
          width: "100%",
        },
      },
      uploader: {
        insertImageAsBase64URI: true,
        process: async (files) => {
          const formData = new FormData();
          files?.forEach((file) => {
            formData.append("file", file);
          });

          try {
            const response = await dispatch(
              uploadAttachments(formData)
            ).unwrap();
            if (response?.data?.url) {
              setUploadedFiles((prevFiles) => [
                ...prevFiles,
                { url: response.data.url, name: files[0].name },
              ]);
              editor.current.editor.selection.insertImage(response.data.url);
            }
            return response.data.url;
          } catch (error) {
            console.error("Upload failed:", error);
            return null;
          }
        },
      },
      events: {
        paste: async (event) => {
          const items = (
            event.clipboardData || event.originalEvent.clipboardData
          ).items;
          for (let item of items) {
            if (item.kind === "file") {
              const file = item.getAsFile();
              if (file) {
                const formData = new FormData();
                formData.append("file", file);
                try {
                  const response = await dispatch(
                    uploadAttachments(formData)
                  ).unwrap();
                  if (response?.data?.url) {
                    setUploadedFiles((prevFiles) => [
                      ...prevFiles,
                      { url: response.data.url, name: file.name },
                    ]);
                    editor.current.editor.selection.insertImage(
                      response.data.url
                    );
                  }
                } catch (error) {
                  console.error("Paste upload failed:", error);
                }
              }
            }
          }
        },
        change: () => {
          if (editor.current) {
            setTimeout(() => {
              const links = editor.current.editor?.querySelectorAll("a");

              links?.forEach((link) => {
                link.style.setProperty("color", "#0000FF", "important");
                link.style.setProperty(
                  "text-decoration",
                  "underline",
                  "important"
                );

                const newLink = link.cloneNode(true);
                link.parentNode.replaceChild(newLink, link);
              });

              const tables = editor.current.editor?.querySelectorAll("table");
              tables?.forEach((table) => {
                table.style.setProperty(
                  "border-collapse",
                  "collapse",
                  "important"
                );
                table.style.setProperty(
                  "border",
                  "1px solid #ccc",
                  "important"
                );

                const cells = table.querySelectorAll("td, th");
                cells.forEach((cell) => {
                  cell.style.setProperty(
                    "border",
                    "1px solid #ccc",
                    "important"
                  );
                  cell.style.setProperty("padding", "5px", "important");
                });
              });
            }, 50);
          }
        },
        afterInit: (jodit) => {
          const css = `
            .jodit-wysiwyg table {
              border-collapse: collapse !important;
              border: 1px solid #ccc !important;
            }
            .jodit-wysiwyg td, .jodit-wysiwyg th {
              border: 1px solid #ccc !important;
              padding: 5px !important;
            }
          `;
          const style = document.createElement("style");
          style.innerHTML = css;
          jodit.ownerDocument.head.appendChild(style);
        },
      },
    }),
    [dispatch, placeholder]
  );

  const handleBlur = useCallback(
    (newContent) => {
      if (isProcessing) return;

      setIsProcessing(true);

      let formattedContent = "";

      if (value === null || value === "") {
        formattedContent = generateOutlookHtml(newContent);
      } else {
        const originalBody = extractBodyContent(value);
        const convertedContent = sanitizeAndConvertToHtml(newContent);

        formattedContent = value.replace(originalBody, convertedContent);
      }
      formattedContent = formattedContent
        .replace(/\r\n/g, "")
        .replace(/\n/g, "")
        .replace(/\t/g, "");
       
      onChange(formattedContent);
      setIsProcessing(false);
    },
    [onChange, isProcessing, value]
  );

  const handleFileDelete = (index) => {
    setUploadedFiles((prevFiles) => prevFiles.filter((_, i) => i !== index));
  };

  const handleDeleteAllFiles = () => {
    setUploadedFiles([]);
  };


  const handleChange = useCallback(
    (newContent) => {
      if (isProcessing) return;

      setIsProcessing(true);

      let formattedContent = "";

      if (value === null || value === "") {
        formattedContent = generateOutlookHtml(newContent);
      } else {
        const originalBody = extractBodyContent(value);
        const convertedContent = sanitizeAndConvertToHtml(newContent);

        formattedContent = value.replace(originalBody, convertedContent);
      }
      formattedContent = formattedContent
        .replace(/\r\n/g, "")
        .replace(/\n/g, "")
        .replace(/\t/g, "");
        const originalBody = extractBodyContent(originalValue);
        const currentBody = extractBodyContent(formattedContent);
        if(originalBody !== currentBody){
          setIsDescriptionChanged(true);
        }else{
          setIsDescriptionChanged(false);
        }

        setIsProcessing(false);
    },
    [isProcessing, value, originalValue, setIsDescriptionChanged]
  );

  return (
    <div className={width}>
      <JoditEditor
        ref={editor}
        value={sanitizedValue}
        config={config}
        tabIndex={1}
        onBlur={handleBlur}
        onChange={handleChange}
      />

      <div className="flex flex-wrap gap-2 mt-4">
        {uploadedFiles.length > 0 ? (
          uploadedFiles.map((file, index) => (
            <div
              key={index}
              className="flex items-center cursor-pointer justify-between bg-gray-50 h-[40px] shrink-0 min-w-[160px] max-w-[274px] p-2 rounded shadow"
            >
              <p className="truncate flex-1" title={file.name}>
                {file.name}
              </p>
              <button
                onClick={() => handleFileDelete(index)}
                className="flex-shrink-0 ml-4"
              >
                <FaRegTrashCan className="text-primary-moSred" />
              </button>
            </div>
          ))
        ) : (
          <p className="text-gray-500">No uploaded files</p>
        )}
        {uploadedFiles.length > 1 && (
          <div className="flex justify-end w-full">
            <button
              onClick={handleDeleteAllFiles}
              className="px-1 py-1 bg-red-500 text-white text-xs font-medium rounded-md shadow hover:bg-red-600 transition"
            >
              Delete All
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
