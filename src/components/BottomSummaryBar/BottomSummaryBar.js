import React from "react";
import "./BottomSummaryBar.scss";
import { useState } from "react";
import { Oval } from "react-loader-spinner";
import { useParams } from "react-router-dom";
import { GetAllItems } from "../models/GetAllItems";

// Komponent BottomSummaryBar
export const BottomSummaryBar = (props) => {
  // Pobieranie shopId z parametrów URL
  let { shopId } = useParams();

  // Destrukturyzacja propsów
  const { activeItem, selected, sceneData } = props;

  // Definiowanie stanów komponentu
  const [colorpickerActive, setColorpickerActive] = useState(false); // Stan aktywności colorpickera
  const [comboboxOpened, setComboboxOpened] = useState(false); // Stan otwarcia comboboxa
  const [arrayOfElements, setArrayOfElements] = useState([]); // Tablica elementów
  const [copyArrayOfElements, setCopyArrayOfElements] = useState([]); // Kopia tablicy elementów
  const [dataLoaded, setDataLoaded] = useState(false); // Stan załadowania danych

  // Pobieranie wszystkich elementów ze sceny
  let AllItems = GetAllItems(sceneData);

  // Znajdowanie minimalnych wartości pozycji X i Y wśród wszystkich elementów
  let minXMesh = _.minBy(AllItems, (item) => item.position.x);
  let minYMesh = _.minBy(AllItems, (item) => item.position.z);
  let minXGlobal = minXMesh.position.x * 100;
  let minYGlobal = minYMesh.position.z * 100;

  // Definiowanie zmiennych dla minimalnych i maksymalnych wartości pozycji X i Y
  let minX;
  let minY;
  let maxX;
  let maxY;

  // Jeśli wybrano co najmniej dwa elementy, oblicz minimalne i maksymalne wartości pozycji X i Y
  if (selected.length >= 2) {
    selected.forEach((element) => {
      // OBLICZ MIN X
      if (minX) {
        if (minX > element.position.x) {
          minX = element.position.x;
        }
      } else {
        minX = element.position.x;
      }

      // OBLICZ MAX X
      if (maxX) {
        if (maxX < element.position.x) {
          maxX = element.position.x;
        }
      } else {
        maxX = element.position.x;
      }

      // OBLICZ MIN Y
      if (minY) {
        if (minY > element.position.z) {
          minY = element.position.z;
        }
      } else {
        minY = element.position.z;
      }

      // OBLICZ MAX Y
      if (maxY) {
        if (maxY < element.position.z) {
          maxY = element.position.z;
        }
      } else {
        maxY = element.position.z;
      }
    });

    // Przeliczanie wartości globalnych na lokalne
    minX = (minXGlobal / 100) * -1 + minX;
    maxX = (minXGlobal / 100) * -1 + maxX;
    minY = (minYGlobal / 100) * -1 + minY;
    maxY = (minYGlobal / 100) * -1 + maxY;
  }

  // Funkcja obsługująca aktywację colorpickera
  const colorPickerHandle = () => {
    setColorpickerActive(!colorpickerActive);
  };

  // Funkcja obsługująca otwarcie comboboxa
  const showAddressesHandler = (event) => {
    // setComboboxOpened(true);
  };

  // Funkcja obsługująca wybór adresu
  const chooseAddressHandler = (address) => {
    const body = {
      shopId: shopId,
      items: [
        {
          uniqueId: activeItem.uuid,
          address: address,
          shapeId: activeItem.shapeId,
          objectName: activeItem.shape,
          color: activeItem.color,
          x: Math.round(Number(activeItem.position.x * 100)),
          y: Math.round(Number(activeItem.position.z * 100)),
          w: activeItem.geometry.parameters.width * 100,
          h: activeItem.geometry.parameters.height * 100,
          rX: activeItem.rotation.x,
          rY: activeItem.rotation.y,
          rZ: activeItem.rotation.z,
        },
      ],
    };

    const headers = {
      "Content-Type": "application/json",
    };
    // axios
    //   .post(API_URL + "/VirtualStore/postElements", JSON.stringify(body), {
    //     headers,
    //   })
    //   .then((response) => {
    //     let responseItems = response.data.items[0];
    //     activeItem.children[0].text = responseItems.address;
    //     activeItem.address = responseItems.address;
    //     setComboboxOpened(false);
    //     setSelected([]);
    //   });
  };

  // Funkcja filtrująca elementy na podstawie wprowadzonego tekstu
  const filterElements = (event) => {
    let copyMainArray = [...copyArrayOfElements];
    if (event.target.value.length > 0) {
      let filteredArray = copyMainArray.filter((item) => {
        return item.address
          .toLowerCase()
          .includes(event.target.value.toLowerCase());
      });
      setArrayOfElements(filteredArray);
    } else {
      setArrayOfElements(copyMainArray);
    }
  };

  // Renderowanie komponentu
  return selected.length === 1 ? (
    <div className="detail-window-container">
      <div className="row separator">
        <div className="label">ID:</div>
        <div className="input">{activeItem.uuid}</div>
      </div>
      <div className="row separator">
        <div className="label">Nazwa:</div>
        <div className="input">{activeItem.shape}</div>
      </div>
      <div className="row separator">
        <div className="label">Adres:</div>
        <div className="input">
          <button
            onClick={(event) => {
              showAddressesHandler(event);
            }}
          >
            {activeItem.address}
          </button>
          {comboboxOpened && (
            <div className="combo-box-container">
              <input
                type="text"
                placeholder="Szukaj..."
                onChange={(event) => filterElements(event)}
              />
              <div className="list-elements">
                {dataLoaded ? (
                  arrayOfElements.map((el, index) => {
                    return (
                      <p
                        key={index}
                        onClick={() => {
                          chooseAddressHandler(el.address);
                        }}
                      >
                        {el.address}, {el.mainSector}, {el.mainSection}
                      </p>
                    );
                  })
                ) : (
                  <div className="loader">
                    <Oval
                      color="white"
                      secondaryColor="gray"
                      width={30}
                      height={30}
                    />
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
      <div className="row separator">
        <div className="label">Dział:</div>
        <div className="input">{activeItem.department}</div>
      </div>
      <div className="row">
        <div className="label">X:</div>
        <div className="input">{(activeItem.position.x * -100).toFixed(0)}</div>
      </div>
      <div className="row separator">
        <div className="label">Y:</div>
        <div className="input">{(activeItem.position.z * 100).toFixed(0)}</div>
      </div>
      {activeItem.geometry.parameters ? (
        <div className="row">
          <div className="label">Szer.:</div>
          <div className="input">
            {activeItem.geometry.parameters.width
              ? activeItem.geometry.parameters.width
              : ""}
            m
          </div>
        </div>
      ) : (
        ""
      )}

      <div className="row">
        <div className="label">Wys.:</div>
        <div className="input">
          {activeItem.geometry.parameters
            ? activeItem.geometry.parameters.height
            : ""}
          m
        </div>
      </div>
      <div className="row separator">
        <div className="label">Gł.:</div>
        <div className="input">
          {activeItem.geometry.parameters
            ? activeItem.geometry.parameters.depth
            : ""}
          m
        </div>
      </div>
      <div className="row">
        <div className="label">Kolor</div>
        <div className="input">
          <button
            onClick={() => {
              colorPickerHandle();
            }}
            style={{
              backgroundColor: "#" + activeItem.color,
              width: "15px",
              height: "15px",
              minWidth: "unset",
            }}
          ></button>
        </div>
      </div>
    </div>
  ) : (
    <div className="detail-window-container">
      <div className="row">Ilość zaznaczonych: {selected.length}</div>
      <div className="row">X: {minX.toFixed(2) + "-" + maxX.toFixed(2)}m</div>
      <div className="row">Y: {minY.toFixed(2) + "-" + maxY.toFixed(2)}m</div>
    </div>
  );
};
