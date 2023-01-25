import React from 'react';
import {AiOutlineLeftCircle} from 'react-icons/ai';

export const RightMenuOpener = (props) => {
    const {setRightMenuOpened} = props
    return (<div className='rightMenuTrigger'><AiOutlineLeftCircle onClick={() => setRightMenuOpened(true)}/></div>)
}