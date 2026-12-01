import { ArrowLeft, FileQuestion } from "lucide-react";
import { Link, useNavigate } from "react-router";
import { Button } from "../components/ui/button";
import { StatusPage } from "./status-page";

export default function NotFoundPage() {
  const navigate = useNavigate();

  return (
    <StatusPage
      icon={<FileQuestion className="size-6" />}
      eyebrow="Error 404"
      display="404"
      title="We couldn't find that page"
      description="The link may be broken, or the page may have moved. Head back and try your search again."
    >
      <div className="flex flex-col items-center justify-center gap-3 sm:flex-row">
        <Button variant="outline" className={"p-5 text-base rounded-sm w-full md:w-auto"} onClick={() => navigate(-1)}>
          <ArrowLeft />
          Go back
        </Button>
        <Button className={"p-5 text-base rounded-sm w-full md:w-auto"}>
          <Link to="/dashboard">Back to dashboard</Link>
        </Button>
      </div>
    </StatusPage>
  );
}