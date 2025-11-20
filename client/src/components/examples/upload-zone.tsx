import { UploadZone } from "../upload-zone";

export default function UploadZoneExample() {
  const handleFileSelect = (file: File) => {
    console.log("File selected:", file.name);
  };

  return (
    <div className="p-8">
      <UploadZone onFileSelect={handleFileSelect} />
    </div>
  );
}
