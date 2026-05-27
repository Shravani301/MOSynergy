import React from "react";
import { useDispatch } from "react-redux";
import { BiSolidFilePdf } from "react-icons/bi";
import { toast } from "react-toastify";
import { MdOutlineFileDownload } from "react-icons/md";
import { IoDocumentTextOutline } from "react-icons/io5";
import { getAttachments } from "../../../redux/slices/AttachmentSlice";
import { ICONS } from "../../../constants/icons";

const Attachments = ({ attachmentsData }) => {
  const dispatch = useDispatch();

  const attachmentLinks = Array.isArray(
    attachmentsData?.eventDetails?.attachmentLinks
  )
    ? attachmentsData.eventDetails.attachmentLinks
    : [];

  const handleDownload = (attachmentId) => {
    dispatch(getAttachments(attachmentId))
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
          const link = document.createElement("a");
          link.href = URL.createObjectURL(blob);
          link.download = data.data.fileDownloadName || "downloaded_file";
          link.click();
          URL.revokeObjectURL(link.href);
        } catch (error) {
          toast.error("Error processing file contents:", error);
        }
      })
      .catch((error) => {
        toast.error("Error fetching or downloading the file:", error);
      });
  };

  const getFileIcon = (fileName) => {
    if (!fileName)
      return <img src={ICONS.DOWNLOADICON} alt="file" className="w-5 h-5" />;

    const fileExtension = fileName.split(".").pop().toLowerCase();

    switch (fileExtension) {
      case "pdf":
        return <BiSolidFilePdf className="text-primary-moSred w-5 h-5" />;
      case "jpg":
      case "jpeg":
      case "png":
      case "gif":
        return <ICONS.IMGICON className="w-5 h-5" />;
      case "mp4":
      case "avi":
      case "mov":
        return <ICONS.VIDEOICON className="w-5 h-5" />;
      default:
        return <IoDocumentTextOutline className=" w-5 h-5" />;
    }
  };

  return (
    <div className="mt-3 w-full">
      <h3 className="text-black text-sm font-medium mb-2">Attachments</h3>
      <div className="flex flex-wrap gap-2">
        {attachmentLinks.length > 0 ? (
          attachmentLinks.map((attachment) => (
            <div
              key={attachment.id}
              className="flex items-center bg-gray-100 px-2 py-2 rounded-lg text-gray-700 text-sm"
            >
              <span className="mr-1">{getFileIcon(attachment.fileName)}</span>
              <span
                className="font-lato text-xs font-bold text-black truncate max-w-[140px] md:max-w-[180px] lg:max-w-[220px] overflow-hidden whitespace-nowrap"
                title={attachment.fileName}
              >
                {attachment.fileName || "file"}
              </span>
              <button
                onClick={() => handleDownload(attachment.id)}
                className="ml-2 hover:text-primary transition-all duration-200"
                title="Download"
                aria-label={`Download ${attachment.fileName || "file"}`}
              >
                <MdOutlineFileDownload className="w-5 h-5" />
              </button>
            </div>
          ))
        ) : (
          <p className="text-gray-500 text-sm">No attachments available</p>
        )}
      </div>
      <hr className="my-4 border-primary-mogrey" />
    </div>
  );
};

export default Attachments;
