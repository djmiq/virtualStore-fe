import React from "react";
import "./LeftMenuComponent.scss";
import { RiCloseCircleLine } from "react-icons/ri";
import { useEffect, useState } from "react";
import axios from "axios";
import { API_URL2 } from "../../env";
import { LeftMenuItem } from "./LeftMenuItem";
import { useParams } from "react-router-dom";

// Komponent LeftMenuComponent
export const LeftMenuComponent = (props) => {
  const [pickingDate, setPickingDate] = useState(null);
  // Destrukturyzacja propsów
  const {
    leftMenuOpened, // Stan otwarcia lewego menu
    setLeftMenuOpened, // Funkcja do ustawiania stanu otwarcia lewego menu
    setFilterModal, // Funkcja do ustawiania stanu modala filtra
    setDataType, // Funkcja do ustawiania typu danych
    changeColorAndText, // Funkcja do zmiany koloru i tekstu
    setOcadoPickingPoints, // Funkcja do ustawiania punktów Ocado
    setPickingWalkId, // Funkcja do ustawiania id Pickingu
  } = props;

  // Definiowanie stanów komponentu
  const [menuStructure, setMenuStructure] = useState(); // Struktura menu
  const [getData, setGetData] = useState(false); // Stan pobierania danych
  const { shopId } = useParams(); // Pobieranie shopId z parametrów URL

  // Efekt uruchamiany po zamontowaniu komponentu lub zmianie stanu getData
  useEffect(() => {
    if (!getData) {
      // Pobieranie opcji menu z API
      // /VirtualStore/get-options/381?date=2024-11-03
      axios
        .get(API_URL2 + `/VirtualStore/get-options/${shopId}`)
        .then((response) => {
          setMenuStructure(response.data); // Ustawianie struktury menu
          setGetData(true); // Ustawianie stanu pobierania danych na true
        });
    }
    // eslint-disable-next-line
  }, [getData]);

  useEffect(() => {
    if (pickingDate) {
      // Pobieranie opcji menu z API
      // /VirtualStore/get-options/381?date=2024-11-03
      axios
        .get(
          API_URL2 + `/VirtualStore/get-options/${shopId}?date=${pickingDate}`
        )
        .then((response) => {
          setMenuStructure(response.data); // Ustawianie struktury menu
          // setGetData(true); // Ustawianie stanu pobierania danych na true
        });
    }
  }, [pickingDate]);

  return (
    <div
      // Ustawia klasę CSS na "left-menu-container" oraz dodatkowo "left-showMenu" lub "left-hideMenu" w zależności od stanu leftMenuOpened
      className={`left-menu-container ${
        leftMenuOpened ? "left-showMenu" : "left-hideMenu"
      }`}
    >
      <div className="modal-content">
        <div className="top-menu-content">
          {/* Ikona zamknięcia menu */}
          <RiCloseCircleLine
            onClick={() => {
              setLeftMenuOpened(false); // Zamknięcie lewego menu
            }}
          />
        </div>
        <div className="left-menu-main-content">
          {/* Renderowanie elementów menu na podstawie struktury menu */}
          {menuStructure &&
            menuStructure.length > 0 &&
            menuStructure.map((item, key) => {
              return (
                <LeftMenuItem
                  key={key} // Klucz elementu
                  name={item.name} // Nazwa elementu
                  color={item.color} // Kolor elementu
                  children={item.subOptions} // Podopcje elementu
                  level={0} // Poziom zagnieżdżenia
                  setLeftMenuOpened={setLeftMenuOpened} // Funkcja do zamykania lewego menu
                  setFilterModal={setFilterModal} // Funkcja do ustawiania stanu modala filtra
                  setDataType={setDataType} // Funkcja do ustawiania typu danych
                  id={item.id} // Identyfikator elementu
                  dynamicLink={item.dynamicLink} // Dynamiczny link elementu
                  changeColorAndText={changeColorAndText} // Funkcja do zmiany koloru i tekstu
                  parentId={item.id} // Identyfikator rodzica elementu
                  setPickingDate={setPickingDate} // Funkcja do ustawiania daty wyboru
                  disableClicking={
                    item.name === "Picking Ocado" &&
                    item?.subOptions?.length === undefined
                      ? true
                      : false
                  } // Wyłączenie klikania dla elementu "Picking Ocado"
                  toogleChildren={
                    item.name === "Picking Ocado" &&
                    item?.subOptions?.length !== undefined
                      ? true
                      : false
                  }
                  setOcadoPickingPoints={setOcadoPickingPoints} // Funkcja do ustawiania punktów Ocado
                  setPickingWalkId={setPickingWalkId} // Funkcja do ustawiania id Pickingu
                />
              );
            })}
        </div>
      </div>
    </div>
  );
};
