import { useEffect } from "react";
import "./RotateElements.scss";
import * as THREE from "three";
import { SaveConfigToAPI } from "../../models/SaveConfigToAPI";
export const RotateElements = (props) => {
  const { setRotateElModal, selected, shopId, sceneData } = props;
  const saveValue = () => {
    const input = document.querySelector("#input-rotate");
    selected.forEach((item) => {
      item.rotateY(THREE.MathUtils.degToRad(input.value));
    });
    SaveConfigToAPI({ shopId: shopId, sceneData: sceneData });
    setRotateElModal(false);
  };

  useEffect(() => {
    const input = document.querySelector("#input-rotate");
    input.focus();
    input.select();
  }, []);
  return (
    <div className="rotate-elements-modal">
      <label>Obrót o: </label>
      <input
        id="input-rotate"
        type="number"
        defaultValue={0}
        onKeyUp={(e) => {
          if (e.keyCode === 13) {
            saveValue();
          } else if (e.keyCode === 27) {
            setRotateElModal(false);
          }
        }}
      />
      °
    </div>
  );
};
