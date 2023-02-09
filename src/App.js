import React from "react";
import "./App.scss";
import * as THREE from "three";
import { Canvas, useThree } from "@react-three/fiber";
import {
  Plane,
  Select,
  TransformControls,
  MapControls,
  Grid,
  Stats,
} from "@react-three/drei";
import { useEffect, useRef, useState } from "react";
import { RightMenu } from "./components/RightMenu/RightMenu";
import { RightMenuOpener } from "./components/RightMenu/RightMenuOpener";
import { LeftMenuComponent } from "./components/LeftMenu/LeftMenuComponent";
import { LeftMenuOpener } from "./components/LeftMenu/LeftMenuOpener";
import { RightToolbar } from "./components/RightToolbar/RightToolbar";
import { AddNewItemModal } from "./components/Modal/AddNewItem/AddNewItemModal";
import axios from "axios";
import { API_URL } from "./env";
import { AddItemToCanvas } from "./components/models/AddItemToCanvas";
import { BottomSummaryBar } from "./components/BottomSummaryBar/BottomSummaryBar";
import { FilterModal } from "./components/Modal/FilterModal/FilterModal";
import { useParams } from "react-router-dom";
import { ContextMenu } from "./components/ContextMenu/ContextMenu";
import {
  copyElementToLeft,
  copyElementToRight,
} from "./components/models/CopingElements";
import { deleteObject } from "./components/models/DeleteObject";
import { MoveElement } from "./components/models/MovingElements";
import { Aligment } from "./components/models/Aligment";
import { TopBar } from "./components/TopBar/TopBar";
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { isNumber } from "lodash";
import { SaveConfigToAPI } from "./components/models/SaveConfigToAPI";
import { CopingGroupElements } from "./components/models/CopingGroupElements";
import { SetAddressModal } from "./components/Modal/SetAddressModal/SetAddressModal";
import { ChangeAddressModal } from "./components/Modal/ChangeAddressModal/ChangeAddressModal";
import { EditButton } from "./components/EditButton";
import { Switcher3D } from "./components/Switcher3D";
import { RotateElements } from "./components/Modal/RotateElements/RotateElements";

function App() {
  const [rightMenuOpened, setRightMenuOpened] = useState(false);
  const [leftMenuOpened, setLeftMenuOpened] = useState(false);
  const [backgroundImage, setBackgroundImage] = useState(null);
  const [backgroundWidth, setBackgroundWidth] = useState(0);
  const [backgroundHeight, setBackgroundHeight] = useState(0);
  const [selected, setSelected] = useState([]);
  const [objectOnCanvas, setObjectOnCanvas] = useState([]);
  const [addItemModalOpen, setAddItemModalOpen] = useState(false);
  const [transformControlsMode, setTransformControlsMode] =
    useState("translate");
  const [rotate15degMode, setRotate15degMode] = useState(true);
  const [snapRotateNumber, setSnapRotateNumber] = useState();
  const [mapDataLoaded, setMapDataLoaded] = useState(false);
  const [showX, setShowX] = useState(true);
  const [showY, setShowY] = useState(true);
  const [showZ, setShowZ] = useState(true);
  const active = selected[0];
  const canvasRef = useRef();
  const controlsRef = useRef();
  const [sceneData, setSceneData] = useState();
  const appRender = useRef(0);
  const [itemEdited, setItemEdited] = useState(false);
  const [view2D, setView2D] = useState(true);
  const [filterModal, setFilterModal] = useState(null);
  const [dataType, setDataType] = useState();
  const [stepModal, setStepModal] = useState(false);
  const [contextMenu, setContextMenu] = useState({});
  const [contextMenuAction, setContextMenuAction] = useState();
  const [shopName, setShopName] = useState();
  const [step, setStep] = useState(1);
  const [showGrid, setShowGrid] = useState(false);
  const [showAddressModal, setShowAddressModal] = useState(false);
  const [defaultAddressModal, setDefaultAddressModal] = useState();
  const [changeAddressModal, setChangeAddressModal] = useState(false);
  const [catalogueRows, setCatalogueRows] = useState();
  const copyElements = useRef();
  const [allObjects, setAllObjects] = useState();
  const [rotateElModal, setRotateElModal] = useState();
  const mapRotation = useRef();

  appRender.current++;

  const { shopId } = useParams();
  const { uids } = useParams();
  const arrayUids = uids.split(",");
  const { editMode } = useParams();
  const { selectedId } = useParams();

  function TexturedPlane() {
    // const texture = useTexture("/img/mapa1.jpg");
    const material = new THREE.MeshBasicMaterial({
      color: "white",
      // map: texture,
    });
    // const [refPlane] = usePlane(()=>({
    //   mass: 10,
    //   position: [0,0,0],
    //   rotation: [-Math.PI/2, 0, 0],
    //   type: 'Static'
    // }))
    // const material = new THREE.MeshBasicMaterial( { color: 'white'} );
    material.side = THREE.DoubleSide;
    return (
      <Plane
        args={[(backgroundWidth / 100) * 1.03, (backgroundHeight / 100) * 1.03]}
        rotation={[-Math.PI / 2, 0, 0]}
        material={material}
      />
    );
  }

  const Test = () => {
    const state = useThree();
    if (selected.length === 0 && state.scene.children) {
      state.scene.children.forEach((el) => {
        if (el.type === "Group") {
          let groupItems = el.children;
          groupItems.forEach((mesh) => {
            if (mesh.material.wireframe) {
              mesh.material.wireframe = false;
            }
          });
        }
      });
    }
    // console.log(state);
    // console.log("Scene polycount:", state.gl.info.render.triangles);
    // console.log("Active Drawcalls:", state.gl.info.render.calls);
    // console.log("Textures in Memory", state.gl.info.memory.textures);
    // console.log("Geometries in Memory", state.gl.info.memory.geometries);
    setSceneData(state.scene);
  };

  useEffect(() => {
    axios.get(API_URL + "/VirtualStore/getCatalogue").then((response) => {
      const data = response.data.catalogueRows;
      setCatalogueRows(response.data.catalogueRows);
      let allObjects2 = {};
      data.forEach((item) => {
        allObjects2[item.name] = new THREE.BoxGeometry(
          item.width / 100,
          item.height / 100,
          item.depth / 100
        );
      });
      setAllObjects(allObjects2);
    });
  }, []);

  useEffect(() => {
    let body;
    if (uids !== "0") {
      body = {
        shopId: shopId,
        uids: arrayUids,
      };
    } else {
      body = {
        shopId: shopId,
      };
    }

    let headers = {
      "Content-Type": "application/json",
    };
    if (!mapDataLoaded && sceneData && allObjects) {
      let minX;
      let maxX;
      let minY;
      let maxY;
      let color;

      axios
        .post(API_URL + "/VirtualStore/map", JSON.stringify(body), {
          headers,
        })
        .then((response) => {
          setShopName(response.data.shopName);

          const groupedRotation = _.groupBy(
            response.data.items,
            (o, key) => o.rZ
          );
          const keys = Object.keys(groupedRotation);
          let maxKeyLength = 0;
          let maxKey;
          keys.forEach((item) => {
            if (groupedRotation[item].length > maxKeyLength) {
              maxKeyLength = groupedRotation[item].length;
              maxKey = groupedRotation[item];
            }
          });
          const cameraRotation = Math.round(
            THREE.MathUtils.radToDeg(
              maxKey[0].rZ !== 0 ? maxKey[0].rZ : maxKey[0].rY
            )
          );
          mapRotation.current = cameraRotation;

          response.data.items.forEach((item) => {
            // MIN X
            if (minX) {
              if (minX > item.x) {
                minX = item.x;
              }
            } else {
              minX = item.x;
            }
            // MAX X
            if (maxX) {
              if (maxX < item.x) {
                maxX = item.x;
              }
            } else {
              maxX = item.x;
            }
            // MIN Y
            if (minY) {
              if (minY > item.y) {
                minY = item.y;
              }
            } else {
              minY = item.y;
            }
            // MAX Y
            if (maxY) {
              if (maxY < item.y) {
                maxY = item.y;
              }
            } else {
              maxY = item.y;
            }
            if (Number(selectedId) === item.uniqueId) {
              color = "000000";
            } else {
              color = item.color;
            }

            AddItemToCanvas({
              setObjectOnCanvas,
              key: item.uniqueId,
              rX: item.rX,
              rY: item.rY,
              rZ: item.rZ,
              uniqueId: item.uniqueId,
              shapeId: item.shapeId,
              address: item.address,
              department: item.department,
              shape: item.objectName,
              color: color,
              position: [item.x / 100, item.h / 100 / 2, item.y / 100],
              shelfs: item.shelfs,
              allObjects: allObjects,
            });
          });
        })
        .then(() => {
          if (controlsRef) {
            let camera = controlsRef.current.object;
            if (camera.position) {
              let pointX = (minX + maxX) / 2 / 100;
              let pointY = (minY + maxY) / 2 / 100;
              const point = new THREE.Vector3(
                isNaN(pointX) ? 0 : pointX,
                100,
                isNaN(pointY) ? 0 : pointY
              );
              const point2 = new THREE.Vector3(
                isNaN(pointX) ? 0 : pointX,
                0,
                isNaN(pointY) ? 0 : pointY
              );
              camera.position.copy(point);
              camera.lookAt(point.x, 0, -point.y);
              if (editMode === "0") {
                if (Math.abs(mapRotation.current) === 0) {
                  camera.up.set(0, 1, 0);
                } else if (mapRotation.current === 90) {
                  camera.up.set(-1, 0, 0);
                } else if (Math.abs(mapRotation.current) === 180) {
                  camera.up.set(0, -1, 0);
                } else if (mapRotation.current === -90) {
                  camera.up.set(1, 0, 0);
                }
              }

              camera.updateProjectionMatrix();
              camera.updateMatrix();
              let zoom;
              zoom = Math.min(
                (camera.left * 2) / (maxX - minY),
                (camera.top * 2) / (maxY - minY)
              );
              if (zoom < 0) {
                zoom = zoom * 90 * -1;
              } else {
                zoom = 100;
              }
              camera.zoom = zoom;
              controlsRef.current.target.copy(point2);
              controlsRef.current.update();
              setMapDataLoaded(true);
            }
          }
        });
    }
  }, [mapDataLoaded, sceneData, allObjects]);

  useEffect(() => {
    if (transformControlsMode === "translate") {
      setShowX(true);
      setShowY(false);
      setShowZ(true);
    }
    if (transformControlsMode === "rotate") {
      setShowX(false);
      setShowY(true);
      setShowZ(false);
    }
    if (transformControlsMode === "scale") {
      setShowX(true);
      setShowY(false);
      setShowZ(true);
    }
  }, [transformControlsMode]);

  useEffect(() => {
    if (backgroundImage) {
      let reader = new FileReader();
      reader.readAsDataURL(backgroundImage);
      reader.onload = (event) => {
        let image = new Image();
        image.src = event.target.result;
        image.onload = function () {
          setBackgroundHeight(this.height);
          setBackgroundWidth(this.width);
        };
      };
    } else {
      setBackgroundHeight(0);
      setBackgroundWidth(0);
    }

    if (selected.length > 0) {
      selected.forEach((item) => (item.material.wireframe = true));
      setItemEdited(true);
    }
  }, [backgroundImage, selected]);

  if (itemEdited === true) {
    window.onbeforeunload = (event) => {
      event.preventDefault();
      return (event.returnValue = "Nie zapisałeś zmian! Czy chcesz wyjść?");
    };
  } else {
    window.onbeforeunload = null;
  }

  const setSelectedHandle = (event) => {
    if (editMode === "2" || editMode === "1" || editMode === "0") {
      let copySelected = [];
      if (event.length > 0) {
        event.forEach((item) => {
          if (item.geometry.parameters && isNumber(item.uuid)) {
            copySelected.push(item);
          } else if (item.parent.type === "Mesh") {
            // copySelected.push(item.parent);
          }
        });
      } else if (event.length === 0) {
        copySelected = [];
      }

      if (event.length === 1 && selected.length === 0) {
        if (
          event[0].parent.type === "Mesh" &&
          isNumber(event[0].parent.uuid) &&
          event[0].geometry.type !== "PlaneGeometry"
        ) {
          console.log(event[0]);
          copySelected = [event[0].parent];
          setShowAddressModal(true);
          setDefaultAddressModal(event[0].parent.address);
        }
      }

      setSelected(copySelected);
    }
  };

  if (active && transformControlsMode === "rotate" && rotate15degMode) {
    const roundedX = Math.round(THREE.MathUtils.radToDeg(active.rotation._x));
    const roundedY = Math.round(THREE.MathUtils.radToDeg(active.rotation._y));
    const roundedZ = Math.round(THREE.MathUtils.radToDeg(active.rotation._z));

    active.rotation._x = THREE.MathUtils.degToRad(roundedX);
    active.rotation._y = THREE.MathUtils.degToRad(roundedY);
    active.rotation._z = THREE.MathUtils.degToRad(roundedZ);
  }

  useEffect(() => {
    if (rotate15degMode) {
      setSnapRotateNumber(15);
    } else {
      setSnapRotateNumber(1);
    }
  }, [rotate15degMode]);

  useEffect(
    (sceneData) => {
      if (dataType) {
        const body = {
          shopId: shopId,
          dataType: dataType,
        };
        const headers = {
          "Content-Type": "application/json",
        };
        axios
          .post(API_URL + "/VirtualStore/getData", JSON.stringify(body), {
            headers,
          })
          .then((response) => {
            const responseData = response.data.items;
            const currentScene = sceneData.children[0].children;
            responseData.forEach((item) => {
              currentScene.forEach((item2) => {
                if (item2.children[0].uuid === item.uniqueId) {
                  item2.children[0].material.color = new THREE.Color(
                    item.dataColor
                  );
                  item2.children[0].material.emissive = new THREE.Color(
                    item.dataColor
                  );
                  item2.children[0].children[1].text =
                    item2.children[0].address +
                    "\n" +
                    item.dataValue +
                    " (" +
                    item.dataPercent +
                    "%)";
                }
              });
            });
          });
      }
    },
    [dataType]
  );

  useEffect(() => {
    document.addEventListener("click", (e) => {
      if (e.type === "click") {
        if (e.target.tagName === "CANVAS") {
          setContextMenu({ show: false });
          setShowAddressModal(false);
        }
      }
    });
  }, []);

  useEffect(() => {
    if (contextMenuAction === "copyToLeft") {
      copyElementToLeft(...selected, {
        shopId: shopId,
        setObjectOnCanvas: setObjectOnCanvas,
        setSelected: setSelected,
        sceneData: sceneData,
        step: step,
        allObjects: allObjects,
      });
      setContextMenuAction(null);
    }

    if (contextMenuAction === "copyToRight") {
      copyElementToRight(...selected, {
        shopId: shopId,
        setObjectOnCanvas: setObjectOnCanvas,
        setSelected: setSelected,
        sceneData: sceneData,
        step: step,
        allObjects: allObjects,
      });
      setContextMenuAction(null);
    }

    if (contextMenuAction === "deleteItem") {
      deleteObject(selected, {
        shopId: shopId,
        objectOnCanvas: objectOnCanvas,
        setObjectOnCanvas: setObjectOnCanvas,
        setSelected: setSelected,
      });
      setContextMenuAction(null);
    }

    if (contextMenuAction && contextMenuAction.type === "moveToLeft") {
      MoveElement(selected, "left", contextMenuAction.value);
      setContextMenuAction(null);
    }

    if (contextMenuAction && contextMenuAction.type === "moveToRight") {
      MoveElement(selected, "right", contextMenuAction.value);
      setContextMenuAction(null);
    }

    if (contextMenuAction === "alignToEdges") {
      Aligment(selected, "edges");
      setContextMenuAction(null);
    }

    if (contextMenuAction === "alignToTop") {
      Aligment(selected, "top");
      setContextMenuAction(null);
    }

    if (contextMenuAction === "alignToBottom") {
      Aligment(selected, "bottom");
      setContextMenuAction(null);
    }

    if (contextMenuAction === "alignToLeft") {
      Aligment(selected, "left");
      setContextMenuAction(null);
    }

    if (contextMenuAction === "alignToRight") {
      Aligment(selected, "right");
      setContextMenuAction(null);
    }

    if (contextMenuAction === "changeAddresses") {
      setChangeAddressModal(true);
      setContextMenuAction(null);
      setContextMenu({ show: false });
    }
    if (contextMenuAction === "rotateElements") {
      setRotateElModal(selected);
      setContextMenuAction(null);
      setContextMenu({ show: false });
    }
  }, [contextMenuAction]);

  window.addEventListener("resize", onWindowResize, false);

  function onWindowResize() {
    const appContainer = document.querySelector(".App");
    appContainer.style.width = window.innerWidth + "px";
    appContainer.style.height = window.innerHeight + "px";
  }

  document.onkeydown = checkKey;
  function checkKey(e) {
    let step = 0.01;
    if (e.keyCode === 38) {
      moveItems("up", step);
    }

    // COPY ELEMENTS:
    if (e.keyCode === 67) {
      if (e.ctrlKey) {
        copyElements.current = selected;
      }
    }

    // PASTE ELEMENTS:
    if (e.keyCode === 86) {
      if (e.ctrlKey) {
        CopingGroupElements(copyElements.current, {
          shopId: shopId,
          setObjectOnCanvas: setObjectOnCanvas,
          allObjects: allObjects,
        });
      }
    }

    // SAVE OBJECTS:
    if (e.keyCode === 83) {
      e.preventDefault();
      if (e.ctrlKey) {
        SaveConfigToAPI({
          shopId: shopId,
          sceneData: sceneData,
          setItemEdited: setItemEdited,
        });
      }
    }

    // DELETE OBJECTS
    if (e.keyCode === 46) {
      deleteObject(selected, {
        shopId: shopId,
        objectOnCanvas: objectOnCanvas,
        setObjectOnCanvas: setObjectOnCanvas,
        setSelected: setSelected,
      });
    } else if (e.keyCode === 40) {
      moveItems("down", step);
    } else if (e.keyCode === 37) {
      moveItems("left", step);
    } else if (e.keyCode === 39) {
      moveItems("right", step);
    }

    if (e.keyCode === 38 && e.ctrlKey) {
      moveItems("up", 0.1);
    } else if (e.keyCode === 40 && e.ctrlKey) {
      moveItems("down", 0.1);
    } else if (e.keyCode === 37 && e.ctrlKey) {
      moveItems("left", 0.1);
    } else if (e.keyCode === 39 && e.ctrlKey) {
      moveItems("right", 0.1);
    }

    if (e.keyCode === 38 && e.shiftKey) {
      moveItems("up", 1);
    } else if (e.keyCode === 40 && e.shiftKey) {
      moveItems("down", 1);
    } else if (e.keyCode === 37 && e.shiftKey) {
      moveItems("left", 1);
    } else if (e.keyCode === 39 && e.shiftKey) {
      moveItems("right", 1);
    }
  }

  const moveItems = (direction, step) => {
    if (direction === "up") {
      selected.forEach((item) => {
        item.position.set(
          item.position.x,
          item.position.y,
          item.position.z - step
        );
        item.updateMatrix();
      });
    }
    if (direction === "down") {
      selected.forEach((item) => {
        item.position.set(
          item.position.x,
          item.position.y,
          item.position.z + step
        );
        item.updateMatrix();
      });
    }
    if (direction === "left") {
      selected.forEach((item) => {
        item.position.set(
          item.position.x - step,
          item.position.y,
          item.position.z
        );
        item.updateMatrix();
      });
    }
    if (direction === "right") {
      selected.forEach((item) => {
        item.position.set(
          item.position.x + step,
          item.position.y,
          item.position.z
        );
        item.updateMatrix();
      });
    }
  };

  // console.log("Render", appRender.current);
  return (
    <div className="App">
      {editMode === "1" && (
        <>
          <LeftMenuOpener setLeftMenuOpened={setLeftMenuOpened} />
          <LeftMenuComponent
            leftMenuOpened={leftMenuOpened}
            setLeftMenuOpened={setLeftMenuOpened}
            setAddItemModalOpen={setAddItemModalOpen}
            sceneData={sceneData}
            setFilterModal={setFilterModal}
            setDataType={setDataType}
          />
          <EditButton editMode={editMode} shopId={shopId} />
        </>
      )}

      {editMode !== "0" && (
        <Switcher3D
          controlsRef={controlsRef}
          view2D={view2D}
          setView2D={setView2D}
        />
      )}

      {editMode === "2" && (
        <>
          {contextMenu.show ? (
            <ContextMenu
              style={{ top: contextMenu.posY, left: contextMenu.posX }}
              selected={selected}
              selectedItems={selected.length}
              contextMenu={contextMenu}
              setContextMenu={setContextMenu}
              setContextMenuAction={setContextMenuAction}
              step={step}
              setStep={setStep}
            />
          ) : (
            ""
          )}
          <RightToolbar
            view2D={view2D}
            setView2D={setView2D}
            controlsRef={controlsRef}
            sceneData={sceneData}
            setTransformControlsMode={setTransformControlsMode}
            transformControlsMode={transformControlsMode}
            activeItem={active}
            itemEdited={itemEdited}
            setItemEdited={setItemEdited}
            rotate15degMode={rotate15degMode}
            setRotate15degMode={setRotate15degMode}
            setLeftMenuOpened={setLeftMenuOpened}
            setAddItemModalOpen={setAddItemModalOpen}
            stepModal={stepModal}
            setStepModal={setStepModal}
            step={step}
            setShowGrid={setShowGrid}
            showGrid={showGrid}
          />

          <LeftMenuOpener setLeftMenuOpened={setLeftMenuOpened} />
          <LeftMenuComponent
            leftMenuOpened={leftMenuOpened}
            setLeftMenuOpened={setLeftMenuOpened}
            setAddItemModalOpen={setAddItemModalOpen}
            sceneData={sceneData}
            setFilterModal={setFilterModal}
            setDataType={setDataType}
          />
          <TopBar shopname={shopName} />
          <ToastContainer position="top-right" autoClose={2500} />

          {showAddressModal ? (
            <SetAddressModal
              selected={selected}
              setShowAddressModal={setShowAddressModal}
              defaultValue={defaultAddressModal}
              shopId={shopId}
              step={step}
            />
          ) : (
            ""
          )}

          {rotateElModal ? (
            <RotateElements
              selected={selected}
              setRotateElModal={setRotateElModal}
              shopId={shopId}
              sceneData={sceneData}
            />
          ) : (
            ""
          )}

          {changeAddressModal ? (
            <ChangeAddressModal
              setChangeAddressModal={setChangeAddressModal}
              shopId={shopId}
              setSelected={setSelected}
              selected={selected}
            />
          ) : (
            ""
          )}
        </>
      )}
      <Canvas
        ref={canvasRef}
        orthographic={true}
        camera={{ position: [0, 100, 0], fov: 35, zoom: 50 }}
        frameloop="demand"
      >
        <MapControls
          zoomSpeed={4}
          makeDefault
          ref={controlsRef}
          enableDamping={false}
          enableRotate={!view2D}
          minZoom={10}
          zoom={50}
          maxPolarAngle={Math.PI / 2}
        />
        {active && selected.length === 1 && editMode === "2" && (
          <TransformControls
            space="local"
            showX={showX}
            showY={showY}
            showZ={showZ}
            object={active}
            mode={transformControlsMode}
            rotationSnap={(snapRotateNumber * Math.PI) / 180}
            translationSnap={0.01}
          />
        )}
        <Select
          multiple
          box
          onChange={(event) => setSelectedHandle(event)}
          onContextMenu={(e) => {
            setContextMenu({
              show: true,
              posX: e.pageX,
              posY: e.pageY,
            });
            // active = e.object
          }}
        >
          {[...objectOnCanvas]}
        </Select>
        {showGrid ? (
          <Grid
            position={[0, 0, 0]}
            gridSize={[100, 100]}
            cellSize={1}
            sectionSize={1}
            sectionColor="#eee"
            sectionThickness={1}
            infiniteGrid={true}
          />
        ) : (
          ""
        )}
        <TexturedPlane />
        <ambientLight args={[0xffffff]} intensity={1.5} />
        <pointLight intensity={1} position={[0, 10, 1]} />
        <Test />
        {/* <GizmoViewport /> */}
        console.log('to remove')
        <Stats className="own-stats" />
      </Canvas>
      {editMode === "2" && (
        <>
          <RightMenuOpener setRightMenuOpened={setRightMenuOpened} />
          <RightMenu
            rightMenuOpened={rightMenuOpened}
            setRightMenuOpened={setRightMenuOpened}
            backgroundImage={backgroundImage}
            setBackgroundImage={setBackgroundImage}
          />
          {addItemModalOpen && (
            <AddNewItemModal
              setObjectOnCanvas={setObjectOnCanvas}
              setAddItemModalOpen={setAddItemModalOpen}
              controlsRef={controlsRef}
              allObjects={allObjects}
              catalogueRows={catalogueRows}
              setCatalogueRows={setCatalogueRows}
            />
          )}
          {active && (
            <BottomSummaryBar
              activeItem={active}
              selected={selected}
              setSelected={setSelected}
              sceneData={sceneData}
            />
          )}
          {filterModal && (
            <FilterModal
              filterModal={filterModal}
              setFilterModal={setFilterModal}
            />
          )}
        </>
      )}
    </div>
  );
}

export default App;
