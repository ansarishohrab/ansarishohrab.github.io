import { Link } from "react-router-dom";
import UIBorderArticle from "../shared/ui-border-article/UIBorderArticle";

const NotFound = () => (
  <div className="not-found-container">
    <UIBorderArticle>
      <header>
        <h2 className="h2 article-title">Page Not Found</h2>
      </header>
      <p>Sorry, this page does not exist.</p>
      <p style={{ marginTop: "16px" }}>
        <Link className="btn btn-primary" to="/about">
          Go to About
        </Link>
      </p>
    </UIBorderArticle>
  </div>
);

export default NotFound;
