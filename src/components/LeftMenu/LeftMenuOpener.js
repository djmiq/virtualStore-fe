import React from 'react';
import {AiOutlineRightCircle} from 'react-icons/ai';

export const LeftMenuOpener = (props) => {
    const {setLeftMenuOpened} = props
    return (<div className='leftMenuTrigger'><AiOutlineRightCircle onClick={() => setLeftMenuOpened(true)}/></div>)
}