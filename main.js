import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';  // movientos libres de la camara

let plane;
const scene = new THREE.Scene();
scene.background = new THREE.Color(0xfff5db);
const camera = new THREE.PerspectiveCamera( 75, window.innerWidth / window.innerHeight, 0.1, 1000 );

const renderer = new THREE.WebGLRenderer();
renderer.setSize( window.innerWidth, window.innerHeight );
document.body.appendChild( renderer.domElement );

const controls = new OrbitControls( camera, renderer.domElement );

camera.position.set(-2,2,3);
// camera.position.z = 5;
controls.update();

const size = 50;
const divisions = 10;

const gridHelper = new THREE.GridHelper( size, divisions );
scene.add( gridHelper );

const axesHelper = new THREE.AxesHelper( 5 );
scene.add( axesHelper );


// arbol esferico
function crearArbol(h,x,z) {
  const trunkHeight = h * 0.4;
  const trunkwidth = 0.3;
  const radiuscopa=h*0.3;
  const geometry = new THREE.BoxGeometry( trunkwidth, trunkHeight, trunkwidth ); 
  const material = new THREE.MeshBasicMaterial( {color: 0x8B4513, } ); 
  const trunk = new THREE.Mesh( geometry, material ); 
  trunk.position.set(x,trunkHeight/2,z);
  scene.add( trunk );


  const geometryCopa1 = new THREE.SphereGeometry( 1.2, 10, 10); 
  const materialCopa = new THREE.MeshBasicMaterial( {color: 0x38a803, } );
  const copa1 = new THREE.Mesh( geometryCopa1, materialCopa ); 
  

  copa1.position.set(x,trunkHeight+radiuscopa,z);
scene.add( copa1 );
}
// arbon conico
function crearArbol2(h,x,z) {
  const trunkHeight = h * 0.4;
  const trunkradius = 0.3;
  const geometry = new THREE.BoxGeometry( trunkradius, trunkHeight, trunkradius ); 
  const material = new THREE.MeshBasicMaterial( {color: 0x8B4513, } ); 
  const trunk = new THREE.Mesh( geometry, material ); 


  trunk.position.set(x,trunkHeight/2,z);
scene.add( trunk );


const coparadius=h*0.4;
const copaheight=h*0.6; 
  const geometryCopa2 = new THREE.ConeGeometry( coparadius, copaheight, 10); 
  const materialCopa = new THREE.MeshBasicMaterial( {color: 0x38a803, } );
  const copa2 = new THREE.Mesh( geometryCopa2, materialCopa ); 
 copa2.position.set(x,trunkHeight+coparadius,z);
scene.add( copa2 );
}

//suelo ------------------------------
const ground = new THREE.PlaneGeometry( 100, 100);
  const materialGround = new THREE.MeshBasicMaterial( {color: 0x0F9D47, side: THREE.DoubleSide} );
  plane = new THREE.Mesh( ground, materialGround );
  plane.rotation.x = Math.PI / 2;

  scene.add( plane );

// --- Función limpiar ---
function limpiar() {
  const toRemove = [];
  scene.children.forEach(child => {
    if (
      !(child instanceof THREE.GridHelper) &&
      !(child instanceof THREE.AxesHelper) &&
      child !== camera
    ) {
      toRemove.push(child);
    }
  });

  toRemove.forEach(child => {
    scene.remove(child);
    if (child.geometry) child.geometry.dispose();
    if (child.material) {
      if (Array.isArray(child.material)) {
        child.material.forEach(mat => mat.dispose());
      } else {
        child.material.dispose();
      }
    }
  });
scene.add( plane );
}
// ----------------------------------------------------------------------
function crearArbolesInteractivos() {
  const cantidadInput = prompt("¿Cuántos árboles quieres crear?");
  const cantidad = parseInt(cantidadInput);

  if (isNaN(cantidad) || cantidad <= 0) {
    alert("Por favor, introduce un número válido mayor que 0.");
    return;
  }

  for (let i = 0; i < cantidad; i++) {
    const formaInput = prompt(`Árbol ${i+1}: ¿Qué forma? (1 = esférico, 2 = cónico)`);
    const alturaInput = prompt(`Árbol ${i+1}: ¿Qué altura debe tener? (ej: 3, 5, 7)`);
    const altura = parseFloat(alturaInput);

    // Validar altura
    const alturaFinal = isNaN(altura) || altura <= 0 ? 4 : altura;

    // Posición aleatoria
    const x = Math.random() * 80 - 40;
    const z = Math.random() * 80 - 40;

    // Elegir forma según opción 1 o 2
    if (formaInput === "1") {
      crearArbol(alturaFinal, x, z);
    } else if (formaInput === "2") {
      crearArbol2(alturaFinal, x, z);
    } else {
      alert(`Opción inválida. Se creará un árbol esférico (opción 1).`);
      crearArbol(alturaFinal, x, z);
    }
  }
}
// --- EventoOOOOOOOOOOOOOOOOOS ---
document.getElementById("limpiar").addEventListener("click", () => {
  limpiar();
});

document.getElementById("createArbol").addEventListener("click", (e) => {
  crearArbolesInteractivos();
});







function animate() {
    renderer.render( scene, camera );
	controls.update();
  }
  renderer.setAnimationLoop( animate );


  //******************************************
  window.addEventListener( 'resize', onWindowResize, false );

  function onWindowResize(){

      camera.aspect = window.innerWidth / window.innerHeight;
      camera.updateProjectionMatrix();

      renderer.setSize( window.innerWidth, window.innerHeight );

  }
  //****************************************** 

  // 6. Función para dibujar el vector en la escena
function drawVector() {
  // Eliminar el vector anterior si existe
  const oldArrow = scene.getObjectByName('vectorArrow');
  if (oldArrow) {
    scene.remove(oldArrow);
  }

  // Convertir los puntos en objetos THREE.Vector3
  const startPoint = new THREE.Vector3(1,2,1);
  const endPoint = new THREE.Vector3(5,3,3);

  // Calcular la dirección y longitud del vector
  const direction = new THREE.Vector3().subVectors(endPoint, startPoint).normalize();
  const length = startPoint.distanceTo(endPoint);

  // USAR VALORES FIJOS para la punta de la flecha
  const headLength = 0.5; 
  const headWidth = 0.25; 

  // Ajustar la longitud de la línea principal del vector para que no se superponga con la punta
  const adjustedLength = Math.max(0, length - headLength);
  
  // Crear y añadir el ayudante de flecha (ArrowHelper)
  const hex = 0x00ff00; 
  const arrowHelper = new THREE.ArrowHelper(direction, startPoint, adjustedLength, hex, headLength, headWidth);
  
  arrowHelper.name = 'vectorArrow';
  scene.add(arrowHelper);
}

