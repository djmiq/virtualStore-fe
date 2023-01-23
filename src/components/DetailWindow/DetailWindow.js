import './DetailWindow.scss';
import { ChromePicker } from 'react-color';
import * as THREE from 'three';
import { Suspense, useState } from 'react';
import axios from 'axios';
import { API_URL } from '../../env';
import { Oval } from 'react-loader-spinner';
import { useParams } from 'react-router-dom';

export const DetailWindow = (props) => {

    let {shopId} = useParams()
    
    const {activeItem, setSelected} = props;
    const [colorpickerActive, setColorpickerActive] = useState(false);
    const [color, setColor] = useState('#'+activeItem.color);
    const [comboboxOpened, setComboboxOpened] = useState(false);
    const [arrayOfElements, setArrayOfElements] = useState([]);
    const [copyArrayOfElements, setCopyArrayOfElements] = useState([]);
    const [dataLoaded, setDataLoaded] = useState(false);

    let rotation;
    if (activeItem.rotation._x > 0 || activeItem.rotation._x < 0) {
        rotation = (activeItem.rotation._x * (180/Math.PI)).toFixed(0);
    } else {
        rotation = (activeItem.rotation._y * (180/Math.PI)).toFixed(0);
    }

    const changeXHandler = (event) => {
        activeItem.position.x = event.target.value/100
    }

    const changeYHandler = (event) => {
        activeItem.position.z = event.target.value/100
    }

    const changeWidthHandler = (event) => {
        activeItem.geometry.parameters.width = event.target.value/100
    }

    const colorPickerHandle = () => {
        setColorpickerActive(!colorpickerActive)
    }

    const changeColorHandler = (event) => {
        activeItem.material.color = new THREE.Color("rgb("+event.rgb.r+", "+event.rgb.g+", "+event.rgb.b+")");
        activeItem.material.emissive = new THREE.Color("rgb("+event.rgb.r+", "+event.rgb.g+", "+event.rgb.b+")");
        setColor(event.hex);
    }

    const showAddressesHandler = () => {
        setComboboxOpened(true);
        const body = {
            shopId: shopId
        }
        const headers = {
            'Content-Type': 'application/json'
        }
        axios.post(API_URL+'/VirtualStore/getNonUsedElements', JSON.stringify(body), {headers})
        .then((response)=>{
            setDataLoaded(true)
            setArrayOfElements(response.data.elementRows);
            setCopyArrayOfElements(response.data.elementRows);
        })
    }

    const chooseAddressHandler = (address) => {
        let rotation;

        if (activeItem.rotation._x > 0 || activeItem.rotation._x < 0) {
            rotation = (activeItem.rotation._x * (180/Math.PI)).toFixed(0);
        } else {
            rotation = (activeItem.rotation._y * (180/Math.PI)).toFixed(0);
        }

        const body = {
            shopId: shopId,
            items: [
                {
                    uniqueId: activeItem.uuid,
                    address: address,
                    shapeId: activeItem.shapeId,
                    objectName: activeItem.shape,
                    color: activeItem.color,
                    x: Math.round(Number(activeItem.position.x*100)),
                    y: Math.round(Number(activeItem.position.z*100)),
                    w: activeItem.geometry.parameters.width*100,
                    h: activeItem.geometry.parameters.height*100,
                    rX: activeItem.rotation.x,
                    rY: activeItem.rotation.y,
                    rZ: activeItem.rotation.z
                }
            ]
        }
        const headers = {
            'Content-Type': 'application/json'
        }
        axios.post(API_URL+'/VirtualStore/postElements', JSON.stringify(body), {headers})
            .then((response)=>{
                // TO DO (IF CHILDREN TEXT THEN CHANGE TEXT!!!)
                let responseItems = response.data.items[0];
                activeItem.children[1].text = responseItems.address;
                activeItem.address = responseItems.address;
                setComboboxOpened(false);
                setSelected([]);
            })
    }

    const filterElements = (event) => {
        let copyMainArray = [...copyArrayOfElements];
        console.log(event.target.value.length)
        if (event.target.value.length > 0) {
            let filteredArray = copyMainArray.filter((item)=>{
                return item.address.toLowerCase().includes(event.target.value.toLowerCase());
            });
            setArrayOfElements(filteredArray);
        } else {
            setArrayOfElements(copyMainArray);
        }
        
    }

    return (
        activeItem.type === 'Mesh'? (
            <div className="detail-window-container">
            <div className='row'>
                <div className='label'>ID:</div>
                <div className='input'><input type='text' defaultValue={activeItem.uuid} disabled /></div>
            </div>
            <div className='row'>
                <div className='label'>Nazwa:</div>
                <div className='input'><input type='text' defaultValue={activeItem.shape} disabled /></div>
            </div>
            <div className='row'>
                <div className='label'>Adres:</div>
                <div className='input'>
                    <button onClick={()=>{showAddressesHandler()}}>{activeItem.address}</button>
                    {comboboxOpened && (
                        <div className='combo-box-container'>
                            <input type="text" placeholder='Szukaj...' onChange={(event)=>filterElements(event)}/>
                            <div className='list-elements'>
                                {dataLoaded
                                ?
                                    arrayOfElements.map((el, index)=>{
                                        return (
                                            <p key={index} onClick={()=>{chooseAddressHandler(el.address)}}>{el.address}, {el.mainSector}, {el.mainSection}</p>
                                        )
                                    })
                                :
                                <div className='loader'>
                                    <Oval color='white' secondaryColor='gray' width={30} height={30} />
                                </div>
                                
                                }
                                    
                            </div>
                        </div>
                    )}
                </div>
            </div>
            <div className='row'>
                <div className='label'>Dział:</div>
                <div className='input'><input type='text' defaultValue={activeItem.department} /></div>
            </div>
            <div className='row'>
                <div className='label'>Pozycja x:</div>
                <div className='input'><input type='number' onChange={(event)=>changeXHandler(event)} defaultValue={Math.round(activeItem.position.x*100)} /></div>
            </div>
            <div className='row'>
                <div className='label'>Pozycja y:</div>
                <div className='input'><input type='number' onChange={(event)=>changeYHandler(event)} defaultValue={Math.round(activeItem.position.z*100)} /></div>
            </div>
            {activeItem.geometry.parameters.width ? (
                
                <div className='row'>
                    <div className='label'>Szerokość (cm):</div>
                    <div className='input'><input type='number' onChange={(event)=>changeWidthHandler(event)} defaultValue={activeItem.geometry.parameters.width*100} disabled /></div>
                </div>
            ):''}
           
            <div className='row'>
                <div className='label'>Wysokość (cm):</div>
                <div className='input'><input type='number' defaultValue={activeItem.geometry.parameters.height*100} disabled /></div>
            </div>
            <div className='row'>
                <div className='label'>Głębokość (cm):</div>
                <div className='input'><input type='number' defaultValue={activeItem.geometry.parameters.depth*100} disabled /></div>
            </div>
            <div className='row'>
                <div className='label'>Obrót:</div>
                <div className='input'><input type='number' defaultValue={rotation} /></div>
            </div>
            <div className='row'>
                <div className='label'>Kolor</div>
                <div className='input'>
                    <button onClick={()=>{colorPickerHandle()}} style={{backgroundColor: '#'+activeItem.color}}>{'#'+activeItem.color}</button>
                    {colorpickerActive && (
                        <ChromePicker className='sketch-picker' color={color} onChange={(event)=>{changeColorHandler(event)}} />
                    )}    
                </div>
            </div>
        </div>
        ) : ''
    )
}