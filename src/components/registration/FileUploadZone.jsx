import { useCallback } from "react";
import { useDropzone } from "react-dropzone";
import { formatFileSize } from "../../utils/fileUtils";

const FileUploadZone = ({
  label,
  description,
  accept,
  file,
  preview,
  progress,
  error,
  onUpload,
  onRemove,
  isOptional = false,
}) => {
  const onDrop = useCallback(
    (acceptedFiles) => {
      if (acceptedFiles.length > 0) {
        onUpload(acceptedFiles[0]);
      }
    },
    [onUpload]
  );

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: accept.reduce((acc, type) => {
      acc[type] = [];
      return acc;
    }, {}),
    maxFiles: 1,
    multiple: false,
  });

  const isPdf = file?.type === "application/pdf";
  const isSvg = file?.type === "image/svg+xml";

  return (
    <div className="w-full">
      <label className="block text-sm font-bold text-dark-brown uppercase tracking-wide mb-2">
        {label}
      </label>

      {!file ? (
        // Upload Zone
        <div
          {...getRootProps()}
          className={`
            relative border-2 border-dashed rounded-xl p-6 text-center cursor-pointer
            transition-all duration-300 min-h-[180px] flex flex-col items-center justify-center
            ${
              isDragActive
                ? "border-light-brown bg-light-brown/10 scale-[1.02]"
                : error
                ? "border-red/50 bg-red/5"
                : "border-dark-brown/20 bg-milk/30 hover:border-light-brown/50 hover:bg-milk/50"
            }
          `}
        >
          <input {...getInputProps()} />

          {/* Upload Icon */}
          <div
            className={`text-4xl mb-3 ${isDragActive ? "animate-bounce" : ""}`}
          >
            {isDragActive ? "📥" : "📁"}
          </div>

          {isDragActive ? (
            <p className="font-paragraph text-light-brown font-medium">
              Drop the file here...
            </p>
          ) : (
            <>
              <p className="font-paragraph text-dark-brown/70 font-medium mb-1">
                Drag & drop or click to upload
              </p>
              <p className="font-paragraph text-dark-brown/40 text-sm">
                {description}
              </p>
            </>
          )}

          {/* Progress Bar */}
          {progress > 0 && progress < 100 && (
            <div className="absolute bottom-0 left-0 right-0 h-1 bg-gray-200 rounded-b-xl overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-light-brown to-mid-brown transition-all duration-300"
                style={{ width: `${progress}%` }}
              />
            </div>
          )}
        </div>
      ) : (
        // File Preview
        <div className="relative border-2 border-light-brown/30 rounded-xl p-4 bg-light-brown/5">
          <div className="flex items-start gap-4">
            {/* Preview */}
            <div className="w-20 h-20 rounded-lg overflow-hidden bg-white flex-shrink-0 flex items-center justify-center border border-dark-brown/10">
              {isPdf ? (
                <span className="text-3xl">📄</span>
              ) : isSvg ? (
                <img
                  src={preview}
                  alt="Preview"
                  className="w-full h-full object-contain p-2"
                />
              ) : preview ? (
                <img
                  src={preview}
                  alt="Preview"
                  className="w-full h-full object-cover"
                />
              ) : (
                <span className="text-3xl">📁</span>
              )}
            </div>

            {/* File Info */}
            <div className="flex-1 min-w-0">
              <p className="font-paragraph text-dark-brown font-medium truncate">
                {file.name}
              </p>
              <p className="font-paragraph text-dark-brown/50 text-sm">
                {formatFileSize(file.size)}
              </p>
              <div className="flex items-center gap-1 mt-1">
                <span className="text-green-500 text-xs">✓</span>
                <span className="font-paragraph text-green-600 text-xs font-medium">
                  Uploaded
                </span>
              </div>
            </div>

            {/* Remove Button */}
            <button
              onClick={(e) => {
                e.stopPropagation();
                onRemove();
              }}
              className="w-8 h-8 rounded-full bg-red/10 text-red hover:bg-red/20 flex items-center justify-center transition-colors flex-shrink-0"
              title="Remove file"
            >
              ✕
            </button>
          </div>

          {/* Upload Progress */}
          {progress > 0 && progress < 100 && (
            <div className="mt-3">
              <div className="flex justify-between text-xs font-paragraph text-dark-brown/50 mb-1">
                <span>Uploading...</span>
                <span>{progress}%</span>
              </div>
              <div className="h-1.5 bg-gray-200 rounded-full overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-light-brown to-mid-brown transition-all duration-300"
                  style={{ width: `${progress}%` }}
                />
              </div>
            </div>
          )}
        </div>
      )}

      {/* Error Message */}
      {error && (
        <p className="mt-2 text-sm text-red font-paragraph flex items-center gap-1">
          <span>⚠️</span> {error}
        </p>
      )}
    </div>
  );
};

export default FileUploadZone;
