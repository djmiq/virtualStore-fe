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
  // Destrukturyzacja propsów
  const {
    leftMenuOpened, // Stan otwarcia lewego menu
    setLeftMenuOpened, // Funkcja do ustawiania stanu otwarcia lewego menu
    setFilterModal, // Funkcja do ustawiania stanu modala filtra
    setDataType, // Funkcja do ustawiania typu danych
    changeColorAndText, // Funkcja do zmiany koloru i tekstu
  } = props;

  // Definiowanie stanów komponentu
  const [menuStructure, setMenuStructure] = useState(); // Struktura menu
  const [getData, setGetData] = useState(false); // Stan pobierania danych
  const { shopId } = useParams(); // Pobieranie shopId z parametrów URL

  // Efekt uruchamiany po zamontowaniu komponentu lub zmianie stanu getData
  useEffect(() => {
    if (!getData) {
      // Pobieranie opcji menu z API
      axios
        .get(API_URL2 + `/VirtualStore/get-options/${shopId}`)
        .then((response) => {
          setMenuStructure(response.data); // Ustawianie struktury menu
          setGetData(true); // Ustawianie stanu pobierania danych na true
        });
    }
    // eslint-disable-next-line
  }, [getData]);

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
                />
              );
            })}
        </div>
      </div>
    </div>
  );
};
