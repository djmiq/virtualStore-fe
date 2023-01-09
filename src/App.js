import './App.scss';
import * as THREE from 'three';
import { Canvas, useThree} from '@react-three/fiber';
import { OrbitControls, Plane, useTexture, Select, TransformControls} from "@react-three/drei";
import { Suspense,  useEffect, useRef, useState } from 'react';
import { RightMenu } from './components/RightMenu/RightMenu';
import { RightMenuOpener } from './components/RightMenu/RightMenuOpener';
import { LeftMenuComponent } from './components/LeftMenu/LeftMenuComponent';
import { LeftMenuOpener } from './components/LeftMenu/LeftMenuOpener';
import { TopMenu } from './components/TopMenu/TopMenu';
import { AddNewItemModal } from './components/Modal/AddNewItem/AddNewItemModal';
import { Object } from './components/Objects/Object';
import axios from 'axios';
import { API_URL } from './env';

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
  const showX = useRef();
  const showY = useRef();
  const showZ = useRef();
  const active = selected[0];
  const canvasRef = useRef();
  const orbitRef = useRef();
  const [sceneData, setSceneData] = useState();
  const appRender = useRef(0);
  const [ itemEdited, setItemEdited ] = useState(false);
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
            mesh.material.wireframe = false;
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
          setObjectOnCanvas((prevState)=>[...prevState, <Object 
            key={item.uniqueId} 
            rotation={item.rotation * (Math.PI/180)} 
            uniqueId={item.uniqueId} 
            shapeId={item.shapeId} 
            address={item.address} 
            department={item.department} 
            shape={item.objectName} 
            color={item.color} 
            position={[item.x/100, item.h/100/2, item.y/100]} />])          
        })
      })
      setMapDataLoaded(true);
    }
  },[mapDataLoaded])

  useEffect(() => {
    if (transformControlsMode === 'translate') {
      showX.current = true;
      showY.current = false;
      showZ.current = true;
    }
    if (transformControlsMode === 'rotate') {
      showX.current = false;
      showY.current = true;
      showZ.current = false;
    }
    if (transformControlsMode === 'scale') {
      showX.current = true;
      showY.current = false;
      showZ.current = true;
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
      selected[0].material.wireframe = true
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

  // console.log('Render', appRender.current);
  return (
    <div className="App">
      <TopMenu sceneData={sceneData} setTransformControlsMode={setTransformControlsMode} transformControlsMode={transformControlsMode} activeItem={active} setObjectOnCanvas={setObjectOnCanvas} setSelected={setSelected} itemEdited={itemEdited} setItemEdited={setItemEdited} />
      <LeftMenuOpener setLeftMenuOpened={setLeftMenuOpened} />
      <LeftMenuComponent leftMenuOpened={leftMenuOpened} setLeftMenuOpened={setLeftMenuOpened} setAddItemModalOpen={setAddItemModalOpen} />
      <Canvas ref={canvasRef} orthographic={false} camera={{position: [0, 100, 0], fov: 35}}>
        <OrbitControls makeDefault ref={orbitRef} />
        {active && <TransformControls showX={showX.current} showY={showY.current} showZ={showZ.current} object={active} mode={transformControlsMode} rotationSnap={(5 * Math.PI) / 180} translationSnap={0.01} />}
        <Select multiple={true} onChange={setSelected} >
          {[...objectOnCanvas]}
        </Select> 
        <Suspense fallback="ladowanie..." >
          <TexturedPlane />
        </Suspense>
        <ambientLight args={[0xffffff]} intensity={1} />
        <pointLight intensity={10} position={[0, 3, 1]} />
        <Test />
      </Canvas>
      <RightMenuOpener setRightMenuOpened={setRightMenuOpened} />
      <RightMenu rightMenuOpened={rightMenuOpened} setRightMenuOpened={setRightMenuOpened} backgroundImage={backgroundImage} setBackgroundImage={setBackgroundImage}/>
      {addItemModalOpen && (<AddNewItemModal setObjectOnCanvas={setObjectOnCanvas} setAddItemModalOpen={setAddItemModalOpen} orbitRef={orbitRef} />)}
    </div>
  );
}

export default App;
