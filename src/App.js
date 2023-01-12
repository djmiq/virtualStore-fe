import './App.scss';
import * as THREE from 'three';
import { Canvas, useThree} from '@react-three/fiber';
import { Plane, useTexture, Select, TransformControls, MapControls} from "@react-three/drei";
import { Suspense,  useEffect, useRef, useState } from 'react';
import { RightMenu } from './components/RightMenu/RightMenu';
import { RightMenuOpener } from './components/RightMenu/RightMenuOpener';
import { LeftMenuComponent } from './components/LeftMenu/LeftMenuComponent';
import { LeftMenuOpener } from './components/LeftMenu/LeftMenuOpener';
import { TopMenu } from './components/TopMenu/TopMenu';
import { AddNewItemModal } from './components/Modal/AddNewItem/AddNewItemModal';
import axios from 'axios';
import { API_URL } from './env';
import { AddItemToCanvas } from './components/models/AddItemToCanvas';
import { DetailWindow } from './components/DetailWindow/DetailWindow';

function App() {
  const [rightMenuOpened, setRightMenuOpened] = useState(false);
  const [leftMenuOpened, setLeftMenuOpened] = useState(false);
  const [backgroundImage, setBackgroundImage] = useState(null);
  const [backgroundWidth, setBackgroundWidth] = useState(0);
  const [backgroundHeight, setBackgroundHeight] = useState(0);
  const [selected, setSelected] = useState([]);
  const [objectOnCanvas, setObjectOnCanvas] = useState([]);
  const [addItemModalOpen, setAddItemModalOpen] = useState(false);
  const [transformControlsMode, setTransformControlsMode] = useState('translate');
  const [mapDataLoaded, setMapDataLoaded] = useState(false);
  const [showX, setShowX] = useState(true);
  const [showY, setShowY] = useState(true);
  const [showZ, setShowZ] = useState(true);
  const active = selected[0];
  const canvasRef = useRef();
  const controlsRef = useRef();
  const [sceneData, setSceneData] = useState();
  const appRender = useRef(0);
  const [ itemEdited, setItemEdited ] = useState(false);
  const [view2D, setView2D] = useState(true)
  appRender.current++;

  function TexturedPlane() {
    const texture = useTexture('./img/mapa1.jpg');    
    const material = new THREE.MeshBasicMaterial( { color: 'white', map: texture} );
    material.side = THREE.DoubleSide;  
    return (
      <Plane args={[(backgroundWidth/100)*1.03, (backgroundHeight/100)*1.03]} rotation={[-Math.PI/2, 0, 0]} material={material} />
    )
  }

  const Test = ()=>{
    const state = useThree();
    if (selected.length === 0 && state.scene.children) {
      state.scene.children.forEach((el)=>{
        if(el.type === 'Group') {
          let groupItems = el.children
          groupItems.forEach((mesh) => {
            mesh.children[0].material.wireframe = false;
          })
        }
      })
    }
    setSceneData(state.scene);
  };

  useEffect(()=>{
    let body = {
      shopId: 518
    }
    let headers = {
      'Content-Type': 'application/json'
    }
    if (!mapDataLoaded) {
      axios.post(API_URL+'/VirtualStore/map', JSON.stringify(body), {headers})
      .then(response=>{
        response.data.items.forEach((item)=>{
          AddItemToCanvas({
            setObjectOnCanvas, 
            key: item.uniqueId, 
            rotation: item.rotation * (Math.PI/180), 
            uniqueId: item.uniqueId,
            shapeId: item.shapeId,
            address: item.address,
            department: item.department,
            shape: item.objectName,
            color: item.color,
            position: [item.x/100, item.h/100/2, item.y/100]
          });        
        })
      })
      setMapDataLoaded(true);
    }
  },[mapDataLoaded])

  useEffect(() => {
    if (transformControlsMode === 'translate') {
      setShowX(true);
      setShowY(false);
      setShowZ(true);
    }
    if (transformControlsMode === 'rotate') {
      setShowX(false);
      setShowY(true);
      setShowZ(false);
    }
    if (transformControlsMode === 'scale') {
      setShowX(true);
      setShowY(false);
      setShowZ(true);
    }
  }, [transformControlsMode])

  useEffect(() => {
    if(backgroundImage) {
      let reader = new FileReader();
      reader.readAsDataURL(backgroundImage);
      reader.onload = (event) => {
        let image = new Image();
        image.src = event.target.result;
        image.onload = function() {
          setBackgroundHeight(this.height);
          setBackgroundWidth(this.width);
        }
      }
    } else {
      setBackgroundHeight(0);
      setBackgroundWidth(0);
    }

    if (selected.length > 0) {
      // selected[0].material.wireframe = true
      setItemEdited(true);
    }
  }, [backgroundImage, selected])

  if(itemEdited === true) {
    window.onbeforeunload = (event) => {
      event.preventDefault()
      return event.returnValue = "Nie zapisałeś zmian! Czy chcesz wyjść?";
    };
  } else {
    window.onbeforeunload = null;
  }

  const setSelectedHandle = (event) => {
    if (event[0] && event[0].geometry.parameters) {
      setSelected(event);
    } else if (event[0] && event[0].parent.type === 'Mesh') {
      setSelected([event[0].parent]);
    } else {
      setSelected([]);
    }
  }

  // console.log('Render', appRender.current);
  return (
    <div className="App">
      <TopMenu view2D={view2D} setView2D={setView2D} controlsRef={controlsRef} sceneData={sceneData} setTransformControlsMode={setTransformControlsMode} transformControlsMode={transformControlsMode} activeItem={active} setObjectOnCanvas={setObjectOnCanvas} objectOnCanvas={objectOnCanvas} setSelected={setSelected} itemEdited={itemEdited} setItemEdited={setItemEdited} />
      <LeftMenuOpener setLeftMenuOpened={setLeftMenuOpened} />
      <LeftMenuComponent leftMenuOpened={leftMenuOpened} setLeftMenuOpened={setLeftMenuOpened} setAddItemModalOpen={setAddItemModalOpen} />
      <Canvas ref={canvasRef} orthographic={true} camera={{position: [0, 100, 0], fov: 35, zoom: 50}}>
        <MapControls makeDefault ref={controlsRef} enableDamping={false} enableRotate={!view2D} />
        {active && <TransformControls showX={showX} showY={showY} showZ={showZ} object={active} mode={transformControlsMode} rotationSnap={(5 * Math.PI) / 180} translationSnap={0.01} />}
        <Select multiple={false} backgroundColor='red' onChange={(event)=>setSelectedHandle(event)} >
          {[...objectOnCanvas]}
        </Select> 
        <Suspense>
          <TexturedPlane />
        </Suspense>
        <ambientLight args={[0xffffff]} intensity={1} />
        <pointLight intensity={4} position={[0, 10, 1]} />
        <Test />
      </Canvas>
      <RightMenuOpener setRightMenuOpened={setRightMenuOpened} />
      <RightMenu rightMenuOpened={rightMenuOpened} setRightMenuOpened={setRightMenuOpened} backgroundImage={backgroundImage} setBackgroundImage={setBackgroundImage}/>
      {addItemModalOpen && (<AddNewItemModal setObjectOnCanvas={setObjectOnCanvas} setAddItemModalOpen={setAddItemModalOpen} controlsRef={controlsRef} />)}
      {/* {active && (<DetailWindow activeItem={active} setSelected={setSelected} />)} */}
    </div>
  );
}

export default App;
