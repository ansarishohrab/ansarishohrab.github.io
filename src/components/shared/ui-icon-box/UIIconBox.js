import Icon from "../icon/Icon";
import "./UIIconBox.scss";
const UIIconBox = (props) => {
  const { icon } = props;
  return (
    <div className="ui-icon-box-container">
      <Icon name={icon} className="ui-icon" />
    </div>
  );
};
export default UIIconBox;
