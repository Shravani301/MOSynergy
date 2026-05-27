import React, { useState, useEffect } from "react";
import { useDispatch } from "react-redux";
import { FaPaperclip } from "react-icons/fa6";
import { FaRegTrashCan } from "react-icons/fa6";
import {ICONS } from "../../../constants/icons";
import s2 from "../../../assets/s2.svg";
import { toast } from "react-toastify";
import pdd from "../../../assets/pdf (1) 1.svg";
import video from "../../../assets/video.svg";
import { uploadAttachments } from "../../../redux/slices/UploadDocumentSlice";
import { getAttachments } from "../../../redux/slices/AttachmentSlice";

const UploadFile = ({
  containerPadding = "pt-4",
  borderRadius = "rounded-lg",
  border,
  background,
  width = "w-96",
  headerTextSize = "text-lg pb-2",
  headerFontWeight = "font-semibold",
  fileItemPadding = "p-2",
  fileItemBorder = "border border-gray-200",
  fileItemRadius = "rounded-md",
  fileItemShadow = "shadow-sm",
  fileNameTextSize = "text-sm",
  fileNameTextColor = "text-gray-700",
  onUploadComplete,
  prepopulatedAttachments = [],
}) => {
  const [uploadedFiles, setUploadedFiles] = useState([]);
  const [isUploading, setIsUploading] = useState(false);

  const dispatch = useDispatch();
  const MAX_TOTAL_SIZE_MB = 20;

  const getTotalSizeMB = (files) => {
    return (
      files.reduce((total, file) => total + (file.size || 0), 0) / (1024 * 1024)
    );
  };

  const handleFileUpload = async (event) => {
    const files = Array.from(event.target.files);

    if (files.length === 0) return;
    setIsUploading(true);

    const duplicateFiles = files.filter((newFile) =>
      uploadedFiles.some((existingFile) => {
        return existingFile.fileName === newFile.name;
      })
    );

    if (duplicateFiles.length > 0) {
      toast.error(`Duplicate file(s) detected. Please select different files.`);
      setIsUploading(false);
      return;
    }

    const currentTotalSize = getTotalSizeMB(uploadedFiles);
    const newFilesSize = getTotalSizeMB(files);
    const newTotalSize = currentTotalSize + newFilesSize;

    if (newTotalSize > MAX_TOTAL_SIZE_MB) {
      toast.error(
        `Total uploaded file size cannot exceed ${MAX_TOTAL_SIZE_MB}MB.`
      );
      setIsUploading(false);
      return;
    }

    try {
      const response = await dispatch(uploadAttachments(files)).unwrap();

      const newFiles = Array.isArray(response?.data) ? response.data : [];

      if (newFiles.length === 0) {
        toast.error("No files were uploaded. Please try again.");
        setIsUploading(false);
        return;
      }

      setUploadedFiles((prevFiles) => [...prevFiles, ...newFiles]);

      if (onUploadComplete) {
        onUploadComplete([...uploadedFiles, ...newFiles]);
      }
    } catch (error) {
      toast.error("File upload error");
    } finally {
      setIsUploading(false);
    }
  };

  const handleDeleteAllFiles = () => {
    setUploadedFiles([]);

    if (onUploadComplete) {
      onUploadComplete([]);
    }

    toast.success("All files have been deleted successfully.");
  };

  const handleFileDelete = async (fileIndex) => {
    const updatedFiles = uploadedFiles.filter(
      (_, index) => index !== fileIndex
    );
    setUploadedFiles(updatedFiles);

    if (onUploadComplete) {
      onUploadComplete(updatedFiles);
    }
  };

  const generatePreview = (file) => {
    const fileType = file.contentType || file.type || "";

    if (fileType.startsWith("image/"))
      return <img src={s2} alt="img" className="w-6 h-6" />;
    if (fileType.startsWith("video/"))
      return <img src={video} alt="video" className="w-6 h-6" />;
    if (fileType === "application/pdf")
      return <img src={pdd} alt="pdf" className="w-6 h-6" />;
    return <span className="text-gray-500 text-lg">📄</span>;
  };

  const handleOpenAttachment = (index) => {
    dispatch(getAttachments(index))
      .unwrap()
      .then((data) => {
        try {
          if (!data.data.fileContents) {
            throw new Error("File contents are missing or undefined.");
          }

          const isBase64 = /^[A-Za-z0-9+/=]+$/.test(
            data.data.fileContents.trim()
          );

          let byteArray;

          if (isBase64) {
            const byteCharacters = atob(data.data.fileContents);
            const byteNumbers = Array.from(byteCharacters, (char) =>
              char.charCodeAt(0)
            );
            byteArray = new Uint8Array(byteNumbers);
          } else {
            byteArray = new Uint8Array(
              data.fileContents.split("").map((char) => char.charCodeAt(0))
            );
          }

          const blob = new Blob([byteArray], { type: data.data.contentType });
          const url = URL.createObjectURL(blob);
          window.open(url, "_blank");
          setTimeout(() => URL.revokeObjectURL(url), 60000);
        } catch (error) {
          toast.error("Error processing file contents:", error);
        }
      })
      .catch((error) => {
        toast.error("Error fetching or opening the file:", error);
      });
  };

  useEffect(() => {
    if (prepopulatedAttachments.length) {
      setUploadedFiles(prepopulatedAttachments);
    }
  }, [prepopulatedAttachments]);

  return (
    <div
      className={`${containerPadding} ${borderRadius} ${border} ${background} ${width}`}
    >
      <h4 className={`${headerTextSize} ${headerFontWeight}`}>Attachment</h4>
      <label
        htmlFor="file-upload"
        className={`flex items-center justify-center gap-[6px] w-auto h-[79.668px] px-4 py-2 border border-dashed border-[#145FF4] rounded-lg bg-[rgba(20,95,244,0.15)] cursor-pointer hover:bg-[rgba(20,95,244,0.25)] mb-4 ml-0 ${
          isUploading ? "opacity-100 cursor-not-allowed" : ""
        }`}
      >
        {isUploading ? (
          <ICONS.UPLOADFILELOADER />
        ) : (
          <>
            <FaPaperclip className="text-primary-moSblue" />
            <span className="text-blue-600 font-medium">
              Upload or Attach File
            </span>
          </>
        )}
      </label>
      <input
        id="file-upload"
        type="file"
        className="hidden"
        multiple
        accept=".jpg,.jpeg,.png,.pdf,.doc,.docx,.mp4,.mp3"
        onChange={handleFileUpload}
      />

      <div className="flex flex-wrap gap-2">
        {uploadedFiles.length > 0 ? (
          uploadedFiles.map((file, index) => (
            <div
              key={index}
              className={`flex items-center cursor-pointer justify-between ${fileItemPadding} ${fileItemBorder}
             ${fileItemRadius} ${fileItemShadow} bg-gray-50 h-[40px] shrink-0 min-w-[160px] max-w-[274px]`}
            >
              <div className="flex items-center gap-2 overflow-hidden">
                {generatePreview(file)}
                <p
                  onClick={() => handleOpenAttachment(file?.id)}
                  className={`truncate ${fileNameTextSize} ${fileNameTextColor} flex-1`}
                  title={file.fileName || file.name}
                >
                  {file.fileName || file.name}
                </p>
              </div>
              <button
                onClick={() => handleFileDelete(index)}
                className="flex-shrink-0 ml-4"
              >
                <FaRegTrashCan className="text-primary-moSred" />
              </button>
            </div>
          ))
        ) : (
          <p className="text-gray-500"></p>
        )}

        {uploadedFiles.length > 1 && (
          <div className=" flex justify-end">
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
};

export default UploadFile;
