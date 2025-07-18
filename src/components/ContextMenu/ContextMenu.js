import "./ContextMenu.scss";
import { ContextMenuItem } from "./ContextMenuItem/ContextMenuItem";
import {
  TbColumnInsertLeft,
  TbColumnInsertRight,
  TbArrowLeftSquare,
  TbArrowRightSquare,
  TbNumbers,
  TbRotate,
} from "react-icons/tb";
import {
  BsAlignTop,
  BsAlignBottom,
  BsAlignStart,
  BsAlignEnd,
  BsAlignCenter,
  BsTrash,
} from "react-icons/bs";
import { useEffect, useRef } from "react";
import { ChooseStepComponent } from "./ContextMenuItem/ChooseStepComponent";
import { MoveElementsComponent } from "./ContextMenuItem/MoveElementsComponent";
import { SplitByDimensionsComponent } from "./ContextMenuItem/SplitByDimensionsComponent";
import { IoMdCut } from "react-icons/io";
import { MdLayers } from "react-icons/md";

// Komponent ContextMenu
export const ContextMenu = (props) => {
  // Destrukturyzacja propsów
  const {
    style,
    selectedItems,
    setContextMenuAction,
    contextMenu,
    step,
    setStep,
    copingQueue,
    setCopingQueue,
  } = props;
  const menuRef = useRef();

  useEffect(() => {
    if (menuRef.current) {
      const menu = menuRef.current;
      const topLeft = menu.getBoundingClientRect();
      const canvasRect = document
        .querySelector("canvas")
        .getBoundingClientRect();

      // Ustawienie początkowej pozycji
      let adjustedTop = contextMenu.posY;
      let adjustedLeft = contextMenu.posX;

      // Sprawdza, czy menu wykracza poza dolną krawędź kanwy
      if (topLeft.y + topLeft.height > canvasRect.bottom) {
        adjustedTop = canvasRect.bottom - topLeft.height - 15;
      }

      // Sprawdza, czy menu wykracza poza górną krawędź kanwy
      if (topLeft.y < canvasRect.top) {
        adjustedTop = canvasRect.top - 30;
      }

      // Sprawdza, czy menu wykracza poza prawą krawędź kanwy
      if (topLeft.x + topLeft.width > canvasRect.right) {
        adjustedLeft = canvasRect.right - topLeft.width;
      }

      // Sprawdza, czy menu wykracza poza lewą krawędź kanwy
      if (topLeft.x < canvasRect.left) {
        adjustedLeft = canvasRect.left;
      }

      // Zastosowanie obliczonej pozycji
      menu.style.top = `${adjustedTop}px`;
      menu.style.left = `${adjustedLeft}px`;
    }
  }, [contextMenu.posX, contextMenu.posY, menuRef]);

  return (
    <div ref={menuRef} style={style} className="context-menu-container">
      <div style={{ display: "flex" }}>
        {/* Element menu kontekstowego do kopiowania elementu w lewo */}
        <div style={{ borderRight: "1px solid grey" }}>
          <div>
            <ContextMenuItem
              icon={<TbColumnInsertLeft />}
              name="Kopiuj element w lewo"
              disabled={selectedItems === 1 ? false : true}
              additional={
                <ChooseStepComponent
                  step={step}
                  setStep={setStep}
                  setContextMenuAction={setContextMenuAction}
                  setContextMenuActionValue="copyToLeft"
                  copingQueue={copingQueue}
                  setCopingQueue={setCopingQueue}
                />
              }
            />
          </div>
          {/* Element menu kontekstowego do kopiowania elementu w prawo */}
          <div>
            <ContextMenuItem
              icon={<TbColumnInsertRight />}
              name="Kopiuj element w prawo"
              disabled={selectedItems === 1 ? false : true}
              additional={
                <ChooseStepComponent
                  step={step}
                  setStep={setStep}
                  setContextMenuAction={setContextMenuAction}
                  setContextMenuActionValue="copyToRight"
                  copingQueue={copingQueue}
                  setCopingQueue={setCopingQueue}
                />
              }
            />
          </div>

          {/* Element menu kontekstowego do zmiany alejki */}
          <div
            onClick={() => {
              setContextMenuAction("changeAlley");
            }}
          >
            <ContextMenuItem
              icon={<TbNumbers />}
              name="Podaj numer alejki"
              disabled={selectedItems > 1 ? false : true}
            />
          </div>
          {/* Element menu kontekstowego do zmiany strony */}
          <div
            onClick={() => {
              setContextMenuAction("changeSide");
            }}
          >
            <ContextMenuItem
              icon={<TbNumbers />}
              name="Podaj numer strony"
              disabled={selectedItems > 1 ? false : true}
            />
          </div>
          {/* Element menu kontekstowego do wyczyszczenia adresów */}
          <div
            onClick={() => {
              setContextMenuAction("clearAddresses");
            }}
          >
            <ContextMenuItem
              icon={<TbNumbers />}
              name="Wyczyść adresy"
              disabled={selectedItems >= 1 ? false : true}
            />
          </div>
          {/* Element menu kontekstowego do podziału elementu */}
          <div
            onClick={() => {
              setContextMenuAction("splitElements");
            }}
          >
            <ContextMenuItem
              icon={<IoMdCut />}
              name="Podziel element"
              disabled={selectedItems > 0 ? false : true}
            />
          </div>
          {/* Element menu kontekstowego do podziału według wymiarów */}
          <div>
            <ContextMenuItem
              icon={<MdLayers />}
              name="Podziel na piętra"
              disabled={selectedItems === 1 ? false : true}
              additional={
                <SplitByDimensionsComponent
                  setContextMenuAction={setContextMenuAction}
                />
              }
            />
          </div>
          {/* Element menu kontekstowego do obrotu zaznaczonych elementów */}
          <div
            onClick={() => {
              setContextMenuAction("rotateElements");
            }}
          >
            <ContextMenuItem
              icon={<TbRotate />}
              name="Odwróć zaznaczone elementy"
              disabled={selectedItems > 0 ? false : true}
            />
          </div>
        </div>
        <div>
          {/* Element menu kontekstowego do wyrównania do środkowych krawędzi */}
          <div
            onClick={() => {
              setContextMenuAction("alignToEdges");
            }}
          >
            <ContextMenuItem
              icon={<BsAlignCenter />}
              name="Wyrównaj do środkowych krawędzi"
              disabled={selectedItems === 2 ? false : true}
            />
          </div>
          {/* Element menu kontekstowego do wyrównania do górnej krawędzi */}
          <div
            onClick={() => {
              setContextMenuAction("alignToTop");
            }}
          >
            <ContextMenuItem
              icon={<BsAlignTop />}
              name="Wyrównaj do górnej krawędzi"
              disabled={selectedItems > 1 ? false : true}
            />
          </div>
          {/* Element menu kontekstowego do wyrównania do dolnej krawędzi */}
          <div
            onClick={() => {
              setContextMenuAction("alignToBottom");
            }}
          >
            <ContextMenuItem
              icon={<BsAlignBottom />}
              name="Wyrównaj do dolnej krawędzi"
              disabled={selectedItems > 1 ? false : true}
            />
          </div>
          {/* Element menu kontekstowego do wyrównania do lewej krawędzi */}
          <div
            onClick={() => {
              setContextMenuAction("alignToLeft");
            }}
          >
            <ContextMenuItem
              icon={<BsAlignStart />}
              name="Wyrównaj do lewej krawędzi"
              disabled={selectedItems > 1 ? false : true}
            />
          </div>
          {/* Element menu kontekstowego do wyrównania do prawej krawędzi */}
          <div
            onClick={() => {
              setContextMenuAction("alignToRight");
            }}
          >
            <ContextMenuItem
              icon={<BsAlignEnd />}
              name="Wyrównaj do prawej krawędzi"
              disabled={selectedItems > 1 ? false : true}
            />
          </div>

          {/* Element menu kontekstowego do przesuwania elementu w lewo */}
          <div>
            <ContextMenuItem
              icon={<TbArrowLeftSquare />}
              name="Przesuń element w lewo"
              disabled={false}
              additional={
                <MoveElementsComponent
                  setContextMenuAction={setContextMenuAction}
                  contextMenuValue={"moveToLeft"}
                />
              }
            />
          </div>
          {/* Element menu kontekstowego do przesuwania elementu w prawo */}
          <div>
            <ContextMenuItem
              icon={<TbArrowRightSquare />}
              name="Przesuń element w prawo"
              disabled={false}
              additional={
                <MoveElementsComponent
                  setContextMenuAction={setContextMenuAction}
                  contextMenuValue={"moveToRight"}
                />
              }
            />
          </div>
        </div>
      </div>
      {/* Element menu kontekstowego do usunięcia elementu */}
      <div
        style={{ flex: 2, justifyContent: "center" }}
        onClick={() => {
          setContextMenuAction("deleteItem");
        }}
      >
        <ContextMenuItem
          icon={<BsTrash />}
          name="Usuń element"
          disabled={false}
          centered
        />
      </div>
    </div>
  );
};
