import { DocumentCard } from "../document-card";

export default function DocumentCardExample() {
  return (
    <div className="p-8 max-w-md">
      <DocumentCard
        id="1"
        name="HPE Cloud Migration Project.pdf"
        type="pdf"
        projectName="HPE Cloud Migration"
        client="HPE Enterprise"
        status="completed"
        uploadDate="Nov 15, 2025"
        onView={() => console.log("View document")}
      />
    </div>
  );
}
