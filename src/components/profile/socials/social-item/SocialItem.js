import Icon from "../../../shared/icon/Icon";
import "./SocialItem.scss";
const SocialItem = (props) => {
  const { item } = props;
  return (
    <div className="social-item-container">
      <a
        href={item.link}
        target="_blank"
        className="social-link"
        rel="noreferrer"
        aria-label={item.label || "Social link"}
        title={item.label || undefined}
      >
        <Icon name={item.icon} className="ui-icon" />
      </a>
    </div>
  );
};

export default SocialItem;
