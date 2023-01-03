import './App.scss';
import * as THREE from 'three';
import { Canvas, useThree} from '@react-three/fiber';
import { OrbitControls, Plane, useTexture, Select, TransformControls} from "@react-three/drei";
import { Suspense, useCallback, useEffect, useRef, useState } from 'react';
import { RightMenu } from './components/RightMenu/RightMenu';
import { RightMenuOpener } from './components/RightMenu/RightMenuOpener';
import { LeftMenuComponent } from './components/LeftMenu/LeftMenuComponent';
import { LeftMenuOpener } from './components/LeftMenu/LeftMenuOpener';
import { TopMenu } from './components/TopMenu/TopMenu';
import { AddNewItemModal } from './components/Modal/AddNewItem/AddNewItemModal';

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
  const [showX, setShowX] = useState(true);
  const [showY, setShowY] = useState(true);
  const [showZ, setShowZ] = useState(true);
  const active = selected[0];
  const canvasRef = useRef();
  const orbitRef = useRef();

  function TexturedPlane() {
    const texture = useTexture('./img/mapa1.jpg');    
    const material = new THREE.MeshBasicMaterial( { color: 'white', map: texture} );
    material.side = THREE.DoubleSide;  
    return (
      <Plane args={[(backgroundWidth/100)*1.03, (backgroundHeight/100)*1.03]} rotation={[-Math.PI/2, 0, 0]} material={material} />
    )
  }

  function Test() {
    const state = useThree()
    console.log(state.scene);

    return;
  }

  useEffect(() => {
    console.log(transformControlsMode);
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
      selected[0].material.wireframe = true
    }
  }, [backgroundImage, selected])

  return (
    <div className="App">
      <TopMenu setTransformControlsMode={setTransformControlsMode} transformControlsMode={transformControlsMode} objectOnCanvas={objectOnCanvas} />
      <LeftMenuOpener setLeftMenuOpened={setLeftMenuOpened} />
      <LeftMenuComponent leftMenuOpened={leftMenuOpened} setLeftMenuOpened={setLeftMenuOpened} setAddItemModalOpen={setAddItemModalOpen} />
      <Canvas ref={canvasRef} orthographic={false} camera={{position: [0, 100, 0], fov: 35}}>
        <OrbitControls makeDefault ref={orbitRef} />
        {active && <TransformControls showX={showX} showY={showY} showZ={showZ} object={active} mode={transformControlsMode} rotationSnap={(5 * Math.PI) / 180} translationSnap={0.02} />}
        <Select onChange={setSelected} >
          {[...objectOnCanvas]}
        </Select> 
        <Suspense>
          <TexturedPlane />
        </Suspense>
        <ambientLight args={[0xffffff]} intensity={1} />
        <Test />
      </Canvas>
      <RightMenuOpener setRightMenuOpened={setRightMenuOpened} />
      <RightMenu rightMenuOpened={rightMenuOpened} setRightMenuOpened={setRightMenuOpened} backgroundImage={backgroundImage} setBackgroundImage={setBackgroundImage}/>
      {addItemModalOpen && (<AddNewItemModal setObjectOnCanvas={setObjectOnCanvas} setAddItemModalOpen={setAddItemModalOpen} orbitRef={orbitRef} />)}
    </div>
  );
}

export default App;
