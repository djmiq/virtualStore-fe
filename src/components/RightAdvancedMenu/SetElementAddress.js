import axios from "axios";
import { useEffect, useRef, useState } from "react";
import { useParams } from "react-router-dom";
import { API_URL2 } from "../../env";
import { DeleteObject } from "../Objects/DeleteObjects";
import { set, uniqueId } from "lodash";
import { toast } from "react-toastify";

export const SetElementAddress = (props) => {
  const { shopId, zoneId } = useParams();
  const [arrayOfElements, setArrayOfElements] = useState([]);
  const [copyArrayOfElements, setCopyArrayOfElements] = useState([]);
  const [checkboxSelected, setCheckboxSelected] = useState(false);
  const [reverse, setReverse] = useState(false);
  const { setArrayItemsToRemove, changeAddressOfElement } = props;
  const [notValidAddress, setNotValidAddress] = useState(false);
  const [inputValue, setInputValue] = useState("");

  const setElementAddress = (uniqueId, element) => {
    if (checkboxSelected) {
      const body = {
        reverse: reverse,
        address: {
          level: element.level,
          alley: element.alley,
          side: element.side,
          element: element.element,
        },
      };

      axios
        .post(
          API_URL2 +
            `/VirtualStore/${shopId}/${zoneId}/Shapes/${uniqueId}/auto-address`,
          body
        )
        .then((response) => {
          const data = response.data;
          changeAddressOfElement(data);
        });
    } else {
      const body = {
        address: {
          level: element.level,
          alley: element.alley,
          side: element.side,
          element: element.element,
        },
      };

      axios
        .post(
          API_URL2 +
            `/VirtualStore/${shopId}/${zoneId}/Shapes/${uniqueId}/address`,
          body
        )
        .then((response) => {
          const data = response.data;
          changeAddressOfElement([data]);
        });
    }
  };

  useEffect(() => {
    axios
      .get(API_URL2 + `/VirtualStore/Shop/${shopId}/free-addresses`)
      .then((response) => {
        setArrayOfElements(response.data);
        setCopyArrayOfElements(response.data);
      });
  }, []);

  const splitAddressToObject = (uniqueId, address) => {
    let element = {
      level: "",
      alley: "",
      side: "",
      element: "",
    };

    const splitAddress = address.split(" ");

    const firstCharacter = address.charAt(0);
    let level = "";
    // when 16 then 'S' end
    switch (firstCharacter) {
      case "R":
        level = "99";
        break;
      case "T":
        level = "-1";
        break;
      case "N":
        level = "0";
        break;
      case "M":
        level = "1";
        break;
      case "K":
        level = "2";
        break;
      case "X":
        level = "3";
        break;
      case "A":
        level = "10";
        break;
      case "B":
        level = "11";
        break;
      case "C":
        level = "12";
        break;
      case "D":
        level = "13";
        break;
      case "E":
        level = "14";
        break;
      case "F":
        level = "15";
        break;
      case "S":
        level = "16";
        break;
      default:
        level = "0";
        break;
    }

    element.level = level;
    element.alley = address.charAt(1) + address.charAt(2) + address.charAt(3);
    element.side = splitAddress[1];
    element.element = splitAddress[2];

    setElementAddress(uniqueId, element);
  };

  return (
    <div className="set-element-address" style={{ margin: "16px" }}>
      <h5 style={{ textAlign: "center", textTransform: "uppercase" }}>
        Ustaw adres elementu
      </h5>
      <div style={{ display: "flex", justifyContent: "space-between" }}>
        {/* <label htmlFor="set-element-address">
          <input
            type="checkbox"
            id="set-element-address"
            onChange={(e) => {
              setCheckboxSelected(e.target.checked);
            }}
            checked={checkboxSelected}
          />
          <span>Autouzupełnienie alejki</span>
        </label> */}
        {/* <div>
          <label htmlFor="reverse-address">
            <input
              type="checkbox"
              id="reverse-address"
              onChange={(e) => {
                setReverse(e.target.checked);
              }}
              checked={reverse}
            />
            <span>Odwróć kolejność</span>
          </label>
        </div> */}
      </div>

      <div
        className="item-container"
        style={{
          display: "flex",
          flexDirection: "column",
          marginTop: "16px",
          maxHeight: "500px",
          overflowY: "scroll",
        }}
      >
        <div className="searcher-element">
          <input
            type="text"
            placeholder="Wyszukaj element"
            style={{
              width: "calc(100% - 16px)",
              padding: "8px",
              border: `1px solid ${notValidAddress ? "#FF0000" : "#444"}`,
              borderRadius: "8px",
              backgroundColor: "#444",
              color: "#fff",
            }}
            onChange={(e) => {
              const value = e.target.value;
              const filteredArray = copyArrayOfElements.filter((element) => {
                return element.address.includes(value);
              });
              setInputValue(value);
              {
                /* REGEX: ^([A-Z])\d\d\d \d\d\d \d\d\d$ */
              }
              const regex = new RegExp("^[A-Z]\\d{3} \\d{3} \\d{3}$");

              if (filteredArray.length === 0) {
                if (regex.test(value)) {
                  setNotValidAddress(false);
                } else {
                  setNotValidAddress(true);
                }
              } else {
                setNotValidAddress(false);
              }

              setArrayOfElements(filteredArray);
            }}
          />
        </div>
        {arrayOfElements.map((element, key) => {
          return (
            <div
              style={{
                marginTop: "4px",
                borderBottom: "1px solid #444",
                cursor: "pointer",
              }}
              className="item"
              key={key}
              onClick={() => {
                setElementAddress(props.item.uniqueId, element);
              }}
            >
              {element.address}
            </div>
          );
        })}

        {arrayOfElements.length === 0 && !notValidAddress ? (
          <div
            style={{
              marginTop: "4px",
              borderBottom: "1px solid #444",
              cursor: "pointer",
              backgroundColor: "#1AA259",
              textAlign: "center",
              marginTop: "24px",
              borderRadius: "8px",
              padding: "4px 8px",
            }}
            className="item"
            onClick={() => {
              const body = {
                address: inputValue,
              };
              axios
                .post(
                  API_URL2 + `/VirtualStore/Shop/${shopId}/add-to-addresses`,
                  body
                )
                .then((res) => {
                  if (res.status === 200) {
                    splitAddressToObject(props.item.uniqueId, inputValue);
                  }
                });
            }}
          >
            Dodaj element do bazy
          </div>
        ) : (
          <div>
            {notValidAddress && arrayOfElements.length === 0 ? (
              <div
                style={{
                  marginTop: "4px",
                  borderBottom: "1px solid #444",
                  cursor: "pointer",
                  color: "#FF0000",
                  textAlign: "center",
                }}
                className="item"
              >
                Niepoprawny adres
              </div>
            ) : (
              ""
            )}
          </div>
        )}
      </div>
    </div>
  );
};
