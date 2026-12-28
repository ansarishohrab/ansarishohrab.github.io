import { useContext } from "react";
import Icon from "../shared/icon/Icon";
import UIBorderArticle from "../shared/ui-border-article/UIBorderArticle";
import ProgressList from "./progress-list/ProgressList";
import TimelineList from "./timeline-list/TimelineList";
import { DataContext } from "../../store/DataContextProvider";
import { downloadResume } from "../../utils/downloadResume";

const Resume = () => {
  const { profile } = useContext(DataContext);

  const handleGeneratePDF = () => downloadResume(profile);

  return (
    <div className="resume-container">
      <UIBorderArticle>
        <header
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
          }}
        >
          <h2 className="h2 article-title">Resume</h2>
          {profile && (
            <button
              onClick={handleGeneratePDF}
              className="btn btn-sm btn-primary download-resume"
              style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}
            >
              <Icon name="bx bx-download" />
              Download Resume
            </button>
          )}
        </header>

        <TimelineList
          icon="bx bx-briefcase"
          title="Experience"
          items={profile?.experiences}
        />

        <TimelineList
          icon="bx bx-book-open"
          title="Education"
          items={profile?.educations}
        />

        <ProgressList title="Languages" items={profile?.languages} />
        <ProgressList title="My Skills" items={profile?.techSkills} />
      </UIBorderArticle>
    </div>
  );
};

export default Resume;
