import React, { useState } from 'react';
import './RightToolbar.scss';
import { BiMove, BiCrop, BiSave, BiMagnet } from 'react-icons/bi';
import { TbColumnInsertLeft, TbColumnInsertRight, TbRotate, TbRotate2, TbArrowLeftSquare, TbArrowRightSquare, TbNumber1, TbNumber2 } from 'react-icons/tb';
import { BsBadge3D, BsAlignStart, BsAlignEnd, BsAlignTop, BsAlignBottom } from 'react-icons/bs';
import { MdDeleteForever, MdAddCircleOutline } from 'react-icons/md';
import { BiSelection } from 'react-icons/bi';
import { AddItemToCanvas } from '../models/AddItemToCanvas';
import { API_URL } from '../../env';
import axios from 'axios';
import { useParams } from 'react-router-dom';

export const RightToolbar = (props) => {
    const { copyStepModal, setActiveMoveItemModal, setTransformControlsMode, transformControlsMode, sceneData, activeItem, setObjectOnCanvas, objectOnCanvas, setSelected, view2D, setView2D, controlsRef, rotate15degMode, setRotate15degMode, activeArray, setAddItemModalOpen, setLeftMenuOpened} = props;
    
    let {shopId} = useParams();
    const [step, setStep] = useState(1);

    function SendConfigToAPI() {
        let body = {
            shopId: shopId
        }
        let items = [];
        const scene = sceneData
        scene.children.forEach(child=>{
            if (child.type === "Group" && child.children.length > 0) {
                child.children.forEach((item)=>{
                    items.push({
                        uniqueId: item.uuid,
                        shapeId: item.userData.shapeId,
                        objectName: item.shape,
                        address: item.userData.address,
                        department: item.userData.department,
                        color: item.userData.color,
                        x: Math.round(Number(item.position.x*100)),
                        y: Math.round(Number(item.position.z*100)),
                        w: item.geometry.parameters.width*100,
                        h: item.geometry.parameters.height*100,
                        rX: item.rotation._x,
                        rY: item.rotation._y,
                        rZ: item.rotation._z,
                    })
                })
            }
        })
        const headers = { 
            'Content-Type': 'application/json'
        };
        body.items = items;
        axios.post(API_URL+'/VirtualStore/postElements', JSON.stringify(body), {headers})
            .then(response=>{
                if (response.status === 200) {
                    props.setItemEdited(false);
                }
            }
        )
            
    }

    

    

    

    const change2DHandler = () => {
        if (view2D) {
            controlsRef.current.object.position._y = 99.99999
        } else {
            controlsRef.current.object.position._y = 45
        }
        setView2D(!view2D);
    }

    const addItemMenuHandler = () => {
        setAddItemModalOpen(true);
        setLeftMenuOpened(false);
    }

    const moveElement = (activeItem, direction) => {
        setActiveMoveItemModal({item: activeItem, direction: direction})
    }

    return (
        <div className="top-menu-container">
            <div className={`item ${view2D?'disabled':'active'}`} onClick={()=>change2DHandler()}><BsBadge3D /></div>
            <div className={`item separator`} onClick={()=>console.log('select group')}><BiSelection /></div>
            <div className={`item ${transformControlsMode === 'translate' ? 'active':'disabled'}`} onClick={()=>setTransformControlsMode('translate')}><BiMove /></div>
            <div className={`item ${transformControlsMode === 'rotate' ? 'active':'disabled'}`} onClick={()=>setTransformControlsMode('rotate')}><TbRotate /></div>
            <div className={`item ${rotate15degMode ? 'active':'disabled'}`} onClick={()=>setRotate15degMode(!rotate15degMode)}><TbRotate2 /></div>
            <div className={`item separator ${transformControlsMode === 'scale' ? 'active':'disabled'}`} onClick={()=>setTransformControlsMode('scale')}><BiCrop /></div>
            <div className={`item ${activeItem?'active':'disabled'}`} onClick={()=>addItemMenuHandler()}><MdAddCircleOutline /></div>
            <div className={`item ${step===1?'active':'disabled'}`} onClick={()=>setStep(1)}><TbNumber1 /></div>
            <div className={`item ${step===2?'active':'disabled'} separator`} onClick={()=>setStep(2)}><TbNumber2 /></div>
            {/* <div className={`item ${activeItem?'active':'disabled'}`} onClick={()=>moveElement(activeItem, 'right')}><TbArrowRightSquare /></div> */}
            {/* <div className={`item ${activeItem?'active':'disabled'}`} onClick={()=>moveElement(activeItem, 'left')}><TbArrowLeftSquare /></div> */}
            {/* <div className={`item ${activeArray.length>1?'active':'disabled'}`} onClick={()=>Aligment(activeArray, 'top')}><BsAlignTop /></div> */}
            {/* <div className={`item ${activeArray.length>1?'active':'disabled'}`} onClick={()=>Aligment(activeArray, 'right')}><BsAlignEnd /></div> */}
            {/* <div className={`item ${activeArray.length>1?'active':'disabled'}`} onClick={()=>Aligment(activeArray, 'bottom')}><BsAlignBottom /></div> */}
            {/* <div className={`item ${activeArray.length>1?'active':'disabled'}`} onClick={()=>Aligment(activeArray, 'left')}><BsAlignStart /></div> */}
            <div className={`item ${activeItem?'active':'disabled'} separator`} onClick={()=>console.log('magnet')}><BiMagnet /></div>
            <div className={`item ${props.itemEdited?'active' : 'disabled'}`} onClick={()=>SendConfigToAPI()}><BiSave /></div>
            {/* <div className={`item active`}><ModeDropDown dataType={dataType} setDataType={setDataType} /></div> */}
        </div>
    )
}