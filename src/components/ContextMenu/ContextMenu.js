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
import { IoMdCut } from "react-icons/io";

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
    setCopingQueue,
  } = props;
  const menuRef = useRef();

  // Efekt uruchamiany po zamontowaniu komponentu
  useEffect(() => {
    const topLeft = menuRef.current.getBoundingClientRect();
    const canvasHeight = document.querySelector("canvas").height;
    const canvasWidth = document.querySelector("canvas").width;

    // Sprawdza, czy menu wykracza poza dolną krawędź kanwy
    if (topLeft.y + topLeft.height > canvasHeight) {
      const menu = document.querySelector(".context-menu-container");
      menu.style.top = contextMenu.posY - topLeft.height + "px";
    }

    // Sprawdza, czy menu wykracza poza prawą krawędź kanwy
    if (topLeft.x + topLeft.width > canvasWidth) {
      const menu = document.querySelector(".context-menu-container");
      menu.style.left = contextMenu.posX - topLeft.width + "px";
    }
    //eslint-disable-next-line
  }, []);

  return (
    <div ref={menuRef} style={style} className="context-menu-container">
      {/* Element menu kontekstowego do kopiowania elementu w lewo */}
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
              setCopingQueue={setCopingQueue}
            />
          }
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
      {/* Element menu kontekstowego do zmiany masowej adresacji */}
      <div
        onClick={() => {
          setContextMenuAction("changeAddresses");
        }}
      >
        <ContextMenuItem
          icon={<TbNumbers />}
          name="Zmień masowo adresację"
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
      {/* Element menu kontekstowego do usunięcia elementu */}
      <div
        onClick={() => {
          setContextMenuAction("deleteItem");
        }}
      >
        <ContextMenuItem
          icon={<BsTrash />}
          name="Usuń element"
          disabled={false}
        />
      </div>
    </div>
  );
};
