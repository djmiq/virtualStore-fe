export const Aligment = (arrayElements, direction) => {
  // LEFT
  if (direction === 'left') {
    let minX;
    arrayElements.forEach((item)=>{
      if(!minX) {minX = item.position.x} else {
        if(item.position.x < minX) {
          minX = item.position.x
        }
      }      
    })
    arrayElements.forEach((item)=>{
      item.position.x = minX
    })
  }

  // RIGHT
  if (direction === 'right') {
    let minX;
    arrayElements.forEach((item)=>{
      if(!minX) {minX = item.position.x} else {
        if(item.position.x > minX) {
          minX = item.position.x
        }
      }      
    })
    arrayElements.forEach((item)=>{
      item.position.x = minX
    })
  }

  // TOP
  if (direction === 'top') {
    let minZ;
    arrayElements.forEach((item)=>{
      console.log(item.position.z)
      if(!minZ) {minZ = item.position.z} else {
        if(item.position.z < minZ) {
          minZ = item.position.z
        }
      }      
    })
    arrayElements.forEach((item)=>{
      item.position.z = minZ
    })
  }

  // BOTTOM
  if (direction === 'bottom') {
    let minZ;
    arrayElements.forEach((item)=>{
      console.log(item.position.z)
      if(!minZ) {minZ = item.position.z} else {
        if(item.position.z > minZ) {
          minZ = item.position.z
        }
      }      
    })
    arrayElements.forEach((item)=>{
      item.position.z = minZ
    })
  }
}