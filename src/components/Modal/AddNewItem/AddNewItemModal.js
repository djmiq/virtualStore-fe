import React from 'react';
import './AddNewItemModal.scss';
import { API_URL } from '../../../env';
import axios from 'axios';
import { Suspense, useEffect, useState } from 'react';
import { AddItemToCanvas } from '../../models/AddItemToCanvas';
import { useParams } from 'react-router-dom';
import { toast } from 'react-toastify';

export const AddNewItemModal = (props) => {
    const {controlsRef, setObjectOnCanvas} = props;
    const [catalogueRows, setCatalogueRows] = useState([]);
    const {shopId} = useParams();
    let posX;
    let posY;
    if(controlsRef.current.target.x !== NaN && controlsRef.current.target.z !== NaN) {
        posX = Number(controlsRef.current.target.x*100).toFixed(0);
        posY = Number(controlsRef.current.target.z*100).toFixed(0)
    } else {
        posX = 0;
        posY = 0;
    }
    const addObjectToCanvasHandler = (element) => {
        let body = {
            shopId: shopId,
            items: 
            [
                {
                    uniqueId: 0,
                    shapeId: element.shapeId,
                    objectName: element.name,
                    color: element.color,
                    x: posX,
                    y: posY,
                    w: element.width,
                    h: element.height,
                    rX: 0,
                    rY: 0,
                    rZ: 0,
                }
            ]
        };

        const headers = { 
            'Content-Type': 'application/json'
        };

        axios.post(API_URL+'/VirtualStore/newElement', JSON.stringify(body), {headers})
            .then((result) => {
                result.data.items.forEach(item=>{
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
                        color: item.color,
                        position: [item.x/100, item.h/100/2, item.y/100]
                      });
                })
                toast('Poprawnie dodano element', {type: 'success'})
            }).catch((err) => {
                console.log(err);
            });
        props.setAddItemModalOpen(false);
    }

    useEffect(()=>{
        axios.get(API_URL+'/VirtualStore/getCatalogue')
            .then(response=>{
                setCatalogueRows(response.data.catalogueRows)
            })
    }, [])

    return (
        <div className="add-new-item-modal-container">
            <Suspense fallback={<h1>Ładowanie...</h1>}>
                {catalogueRows.map((el, index)=>{
                    return <div key={index} className='item' onClick={()=>addObjectToCanvasHandler(el)}>{el.name}</div>
                })}
            </Suspense>
        </div>
    )
}