import React from "react";
import { useState } from "react";
import './CenterMenuComponent.scss';
import { AiFillCloseCircle } from 'react-icons/ai';

export const CenterMenuComponent = (props) => {
    const {backgroundImage, setBackgroundImage} = props;

    return (
        <>
            <h4>Własne zdjęcie tła:</h4>
            {backgroundImage && (
                <div className="image-container">
                    <img alt="not fount" src={backgroundImage ? URL.createObjectURL(backgroundImage) : "https://default-image.jpg"} />
                    <div className="close-button" onClick={()=>setBackgroundImage(null)}><AiFillCloseCircle /></div>
                </div>
            )}
            {!backgroundImage && (
                <input
                type="file"
                name="myImage"
                onChange={(event) => {
                setBackgroundImage(event.target.files[0]);
                }}
            />
            )}
        </>
    )
}