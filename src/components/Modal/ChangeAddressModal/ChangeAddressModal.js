import axios from "axios";
import "./ChangeAddressModal.scss";
import { API_URL2 } from "../../../env";
import { useParams } from "react-router-dom";
import { useState, useRef, useEffect } from "react";

export const ChangeAddressModal = (props) => {
  const {
    setChangeAddressModal,
    selected,
    addressModalMode,
    changeAddressOfElement,
  } = props;
  // Pobieranie parametrów z URL
  const { shopId, zoneId } = useParams();
  const [value, setValue] = useState(0);
  const inputRef = useRef(null);

  const sendUpdateToAPI = (items) => {
    const itemsArray = items.map((item) => {
      return { shapeId: item.uuid };
    });
    const body = {
      shapes: itemsArray,
      NewAlley: addressModalMode === "alley" ? Number(value) : null,
      NewSide: addressModalMode === "side" ? Number(value) : null,
    };
    axios
      .post(API_URL2 + `/VirtualStore/${shopId}/${zoneId}/Shapes`, body)
      .then((res) => {
        changeAddressOfElement(res.data);
      });
    setChangeAddressModal(false);
  };

  useEffect(() => {
    inputRef.current.focus();
  }, []);

  return (
    <div className="change-address-modal-container">
      <div style={{ display: "flex" }}></div>
      <label>
        Podaj numer {addressModalMode === "alley" ? "Alejki" : "Strony"}
      </label>
      <input
        ref={inputRef}
        type="text"
        id="input-na"
        onChange={(e) => {
          setValue(e.target.value);
        }}
        onKeyUp={(e) => {
          if (e.keyCode === 13) {
            sendUpdateToAPI(selected);
          } else if (e.keyCode === 27) {
            setChangeAddressModal(false);
          }
        }}
      />
    </div>
  );
};
