import axios from "axios";
import { useEffect, useRef, useState } from "react";
import { useParams } from "react-router-dom";
import { API_URL } from "../../env";

export const SetElementAddress = (props) => {
  const { shopId } = useParams();
  const [arrayOfElements, setArrayOfElements] = useState([]);
  const [copyArrayOfElements, setCopyArrayOfElements] = useState([]);
  const [checkboxSelected, setCheckboxSelected] = useState(true);
  const [reverse, setReverse] = useState(false);
  const { setArrayItemsToRemove } = props;
  const searcherRef = useRef();

  const setElementAddress = (uuid, address) => {
    const body = {
      shopId: shopId,
      autoAddressMatching: checkboxSelected,
      reverse: reverse,
      items: [
        {
          uniqueId: uuid,
          address: address,
        },
      ],
    };

    const headers = {
      "Content-Type": "application/json",
    };

    // console.log(body);
    axios
      .post(API_URL + "/VirtualStore/postElements", JSON.stringify(body), {
        headers,
      })
      .then((response) => {
        // console.log(response);
        if (response.data.status.success) {
          // search object on Canvas
          const items = response.data.items;
          setArrayItemsToRemove(items);
        }
      });
  };

  useEffect(() => {
    const body = {
      shopId: shopId,
    };

    const headers = {
      "Content-Type": "application/json",
    };

    axios
      .post(
        API_URL + "/VirtualStore/getNonUsedElements",
        JSON.stringify(body),
        {
          headers,
        }
      )
      .then((response) => {
        setArrayOfElements(response.data.elementRows);
        setCopyArrayOfElements(response.data.elementRows);
        searcherRef.current.focus();
      });
  }, []);

  return (
    <div className="set-element-address" style={{ margin: "16px" }}>
      <h5 style={{ textAlign: "center", textTransform: "uppercase" }}>
        Ustaw adres elementu
      </h5>
      <div style={{ display: "flex", justifyContent: "space-between" }}>
        <label htmlFor="set-element-address">
          <input
            type="checkbox"
            id="set-element-address"
            onChange={(e) => {
              setCheckboxSelected(e.target.checked);
            }}
            checked={checkboxSelected}
          />
          <span>Autouzupełnienie alejki</span>
        </label>
        <div>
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
        </div>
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
        <div className="searcher">
          <input
            ref={searcherRef}
            type="text"
            placeholder="Wyszukaj element"
            style={{
              width: "calc(100% - 16px)",
              padding: "8px",
              border: "1px solid #444",
              borderRadius: "8px",
              backgroundColor: "#444",
              color: "#fff",
            }}
            onChange={(e) => {
              const value = e.target.value;
              const filteredArray = copyArrayOfElements.filter((element) => {
                return element.address.includes(value);
              });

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
                setElementAddress(props.item.uuid, element.address);
              }}
            >
              {element.address}
            </div>
          );
        })}
      </div>
    </div>
  );
};
