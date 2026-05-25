import { useEffect, useState } from "react"
import { useDropzone } from "react-dropzone"
import { FiUploadCloud } from "react-icons/fi"

export default function Upload({
  name,
  label,
  setValue,
  errors,
  video = false,
  defaultValue = null,
}) {

  const [selectedFile, setSelectedFile] = useState(null)
  const [previewSource, setPreviewSource] = useState(defaultValue || null)

  // Handle File Drop
  const onDrop = (acceptedFiles) => {

    const file = acceptedFiles[0]

    if (!file) return

    setSelectedFile(file)

    const fileReader = new FileReader()

    fileReader.readAsDataURL(file)

    fileReader.onloadend = () => {
      setPreviewSource(fileReader.result)
    }
  }

  // Dropzone Config
  const { getRootProps, getInputProps } = useDropzone({
    accept: video
      ? {
          "video/mp4": [".mp4"],
          "video/mkv": [".mkv"],
          "video/webm": [".webm"],
        }
      : {
          "image/jpeg": [".jpeg", ".jpg"],
          "image/png": [".png"],
          "image/webp": [".webp"],
        },

    onDrop,
  })

  // Set file in react-hook-form
  useEffect(() => {
    if (selectedFile) {
      setValue(name, selectedFile, {
        shouldValidate: true,
      })
    }
  }, [selectedFile, setValue, name])

  return (
    <div className="flex flex-col space-y-2">

      {/* Label */}
      <label className="text-sm text-richblack-5">
        {label} <sup className="text-pink-200">*</sup>
      </label>

      {/* Upload Box */}
      <div
        {...getRootProps()}
        className="flex min-h-[250px] cursor-pointer items-center justify-center rounded-md border-2 border-dotted border-richblack-500 bg-richblack-700 p-4"
      >

        {/* Hidden Input */}
        <input {...getInputProps()} />

        {/* Preview */}
        {previewSource ? (
          <div className="flex w-full flex-col p-3">

            {video ? (
              <video
                src={previewSource}
                controls
                className="h-full w-full rounded-md object-cover"
              />
            ) : (
              <img
                src={previewSource}
                alt="Preview"
                className="h-full w-full rounded-md object-cover"
              />
            )}

            {/* Remove Button */}
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation()
                setPreviewSource(null)
                setSelectedFile(null)
                setValue(name, null)
              }}
              className="mt-3 w-fit rounded-md bg-pink-200 px-3 py-1 text-sm font-semibold text-richblack-900"
            >
              Remove
            </button>
          </div>
        ) : (
          // Upload Placeholder
          <div className="flex flex-col items-center justify-center text-center">

            <div className="grid aspect-square w-14 place-items-center rounded-full bg-pure-greys-800">
              <FiUploadCloud className="text-2xl text-yellow-50" />
            </div>

            <p className="mt-2 max-w-[200px] text-richblack-200">
              Drag and drop an {video ? "video" : "image"}, or click to browse
            </p>

            <p className="mt-1 text-xs text-richblack-400">
              {video
                ? "Supported: MP4, MKV, WEBM"
                : "Supported: JPG, JPEG, PNG, WEBP"}
            </p>
          </div>
        )}
      </div>

      {/* Error */}
      {errors[name] && (
        <span className="ml-2 text-xs tracking-wide text-pink-200">
          {label} is required
        </span>
      )}
    </div>
  )
}