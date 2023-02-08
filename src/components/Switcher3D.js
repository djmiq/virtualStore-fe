import { BsBadge3D } from "react-icons/bs";
import { Tooltip as ReactTooltip } from "react-tooltip";
import "./Switcher3D.scss";

export const Switcher3D = (props) => {
  const { controlsRef, view2D, setView2D } = props;
  const change2DHandler = () => {
    if (view2D) {
      controlsRef.current.object.position._y = 99.99999;
    } else {
      controlsRef.current.object.position._y = 45;
    }
    setView2D(!view2D);
  };

  return (
    <div
      className={`item3D ${view2D ? "disabled" : "active"}`}
      onClick={() => change2DHandler()}
      id="3D-icon"
    >
      <BsBadge3D />
      <ReactTooltip
        anchorId="3D-icon"
        place="left"
        html="<b>Tryb 3D</b><i> <br> Jeżeli aktywne użyj prawego klawisza myszki<br>do sterowania widokiem 3D.</i>"
      />
    </div>
  );
};
