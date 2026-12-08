import './App.css';
import { useState } from "react";
import { Canvas } from "@react-three/fiber";
import Scene from "./Scene";

function App() {
  const [domEl, setDomEl] = useState<HTMLElement | null>(null);

  return (
    <main className="font-sans">
      
      <div
        ref={setDomEl}
        className="dom-element absolute top-0 left-0 h-screen w-screen -z-10"
      >
        <p className="flex flex-col">
          WHICH <br />
          WAY <br />
          IS <br />
          UP ?
        </p>
      </div>

      <div className="absolute top-0 left-0 h-screen w-screen">
        <Canvas
          dpr={[1, 2]}
          gl={{ antialias: true }}
          camera={{ fov: 55, near: 0.1, far: 200, position: [0, 0, 5] }}
        >
          <Scene domEl={domEl} />
        </Canvas>
      </div>
    </main>
  );
}

export default App;