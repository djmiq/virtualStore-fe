import { useThree } from "@react-three/fiber";
import { useRef, useState, useEffect } from "react";
import { Vector2, Raycaster, Vector3, Plane } from "three";
import * as THREE from "three";

export default function ExportSelection({ 
  isActive, 
  onSelectionComplete, 
  cameraRef, 
  controlsRef,
  setShowExportModal 
}) {
  const { camera, scene } = useThree();
  const raycaster = useRef(new Raycaster());
  const mouse = useRef(new Vector2());
  const [selectionStart, setSelectionStart] = useState(null);
  const [selectionEnd, setSelectionEnd] = useState(null);
  const [isDrawing, setIsDrawing] = useState(false);
  const [selectionRect, setSelectionRect] = useState(null);

  // Create a virtual ground plane for better intersection detection
  const groundPlane = useRef(new Plane(new Vector3(0, 1, 0), 0));

  // Cleanup function
  useEffect(() => {
    if (!isActive) {
      setSelectionStart(null);
      setSelectionEnd(null);
      setIsDrawing(false);
      setSelectionRect(null);
      return;
    }

    const canvas = document.querySelector("canvas");
    if (!canvas) return;

    const getIntersectionPoint = (event) => {
      const { clientX, clientY } = event;
      mouse.current.x = (clientX / window.innerWidth) * 2 - 1;
      mouse.current.y = -(clientY / window.innerHeight) * 2 + 1;

      raycaster.current.setFromCamera(mouse.current, camera);
      
      // First try to intersect with scene objects
      const intersects = raycaster.current.intersectObjects(scene.children, true);
      
      if (intersects.length > 0) {
        // Use the first intersection point
        return intersects[0].point;
      } else {
        // If no objects found, intersect with ground plane
        const intersectionPoint = new Vector3();
        if (raycaster.current.ray.intersectPlane(groundPlane.current, intersectionPoint)) {
          return intersectionPoint;
        }
      }
      
      return null;
    };

    const handleMouseDown = (event) => {
      if (!isActive) return;
      
      // Only handle left mouse button with Ctrl key
      if (event.button !== 0 || !event.ctrlKey) return;
      
      // Prevent default behavior (map movement)
      event.preventDefault();
      event.stopPropagation();
      
      const intersectionPoint = getIntersectionPoint(event);
      
      if (intersectionPoint) {
        setSelectionStart(intersectionPoint);
        setIsDrawing(true);
        setSelectionEnd(null);
      }
    };

    const handleMouseMove = (event) => {
      if (!isActive || !isDrawing) return;

      const intersectionPoint = getIntersectionPoint(event);
      
      if (intersectionPoint) {
        setSelectionEnd(intersectionPoint);
      }
    };

    const handleMouseUp = (event) => {
      if (!isActive || !isDrawing) return;
      
      // Only handle left mouse button
      if (event.button !== 0) return;
      
      setIsDrawing(false);
      
      // If we don't have selectionEnd, try to get it from current mouse position
      if (selectionStart && !selectionEnd) {
        const intersectionPoint = getIntersectionPoint(event);
        
        if (intersectionPoint) {
          setSelectionEnd(intersectionPoint);
          
          // Process selection after setting selectionEnd
          setTimeout(() => {
            processSelection(selectionStart, intersectionPoint);
          }, 0);
        } else {
          setSelectionStart(null);
          setSelectionEnd(null);
        }
      } else if (selectionStart && selectionEnd) {
        processSelection(selectionStart, selectionEnd);
      } else {
        setSelectionStart(null);
        setSelectionEnd(null);
      }
    };

    const processSelection = (start, end) => {
      // Check if selection is too small (minimum 1 unit)
      const width = Math.abs(end.x - start.x);
      const height = Math.abs(end.z - start.z);
      
      if (width < 1 || height < 1) {
        // Selection too small, reset
        setSelectionStart(null);
        setSelectionEnd(null);
        return;
      }
      
      // Calculate selection rectangle - using X and Z axes for top-down view
      const minX = Math.min(start.x, end.x);
      const maxX = Math.max(start.x, end.x);
      const minZ = Math.min(start.z, end.z);
      const maxZ = Math.max(start.z, end.z);
      
      const centerX = (minX + maxX) / 2;
      const centerZ = (minZ + maxZ) / 2;
      
      const selection = {
        center: new Vector3(centerX, 0, centerZ),
        width: maxX - minX,
        height: maxZ - minZ,
        minX,
        maxX,
        minZ,
        maxZ
      };
      
      setSelectionRect(selection);
      onSelectionComplete(selection);
    };

    // Handle escape key to cancel selection
    const handleKeyDown = (event) => {
      if (event.key === "Escape" && isActive) {
        setSelectionStart(null);
        setSelectionEnd(null);
        setIsDrawing(false);
        setSelectionRect(null);
      }
    };

    canvas.addEventListener("mousedown", handleMouseDown);
    canvas.addEventListener("mousemove", handleMouseMove);
    canvas.addEventListener("mouseup", handleMouseUp);
    window.addEventListener("keydown", handleKeyDown);

    return () => {
      canvas.removeEventListener("mousedown", handleMouseDown);
      canvas.removeEventListener("mousemove", handleMouseMove);
      canvas.removeEventListener("mouseup", handleMouseUp);
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isActive, isDrawing, selectionStart, camera, scene, onSelectionComplete]);

  // Render selection rectangle
  if (!isActive || !selectionStart || !selectionEnd) return null;

  const minX = Math.min(selectionStart.x, selectionEnd.x);
  const maxX = Math.max(selectionStart.x, selectionEnd.x);
  const minZ = Math.min(selectionStart.z, selectionEnd.z);
  const maxZ = Math.max(selectionStart.z, selectionEnd.z);

  return (
    <mesh 
      position={[(minX + maxX) / 2, 0.05, (minZ + maxZ) / 2]}
      rotation={[-Math.PI / 2, 0, 0]} // Rotate to lay flat on XZ plane
    >
      <planeGeometry args={[maxX - minX, maxZ - minZ]} />
      <meshBasicMaterial 
        color="#007bff" 
        transparent 
        opacity={0.4}
        side={THREE.DoubleSide}
      />
    </mesh>
  );
} 