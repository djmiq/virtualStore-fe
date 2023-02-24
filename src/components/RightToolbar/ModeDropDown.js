import axios from "axios";
import { useEffect, useState } from "react";
import { AiOutlineDown } from "react-icons/ai";
import { toast } from "react-toastify";
import { API_URL } from "../../env";
import "./ModeDropDown.scss";

export const ModeDropDown = (props) => {
  const [dropdownOpened, setDropDownOpened] = useState(false);
  const [menuItems, setMenuItems] = useState();
  const { dataType, setDataType } = props;

  useEffect(() => {
    axios.get(API_URL + "/VirtualStore/getDataTypes").then((response) => {
      if (response.data.status.success) {
        setMenuItems(response.data);
      } else {
        toast(response.data.status.message, { type: "error" });
      }
    });
  }, []);

  return (
    <div className="mode-dropdown-container">
      <button onClick={() => setDropDownOpened(!dropdownOpened)}>
        {dataType ? dataType.title : "Wybierz Widok"} <AiOutlineDown />
      </button>
      {dropdownOpened && (
        <div className="dropdown-content">
          {menuItems.map((item, key) => {
            return (
              <div
                key={key}
                className="menu-item"
                onClick={() => {
                  setDataType(item);
                  setDropDownOpened(false);
                }}
              >
                {" "}
                {item.title}{" "}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
