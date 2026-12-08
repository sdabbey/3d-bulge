import { useFrame, useThree } from "@react-three/fiber";
import { useEffect, useMemo, useRef, useState } from "react";


import * as THREE from "three";
import html2canvas from "html2canvas-pro";
import { debounce } from "lodash";

import vertexShader from "./shaders/vertex.glsl?raw";
import fragmentShader from "./shaders/fragment.glsl?raw";




const useDomToCanvas = (domEl: HTMLElement | null) => {
    const [texture, setTexture] = useState<THREE.CanvasTexture | null>(null);

    useEffect(() => {
        if (!domEl) return;
        let cancelled = false;
        const convertDomToCanvas = async () => {
           try {
                await document.fonts.ready;
                const canvas = await html2canvas(domEl, { backgroundColor: null });
                console.log("captured", canvas.width, canvas.height);
                if (cancelled) return;
                const tex = new THREE.CanvasTexture(canvas);
                tex.colorSpace = THREE.SRGBColorSpace;
                setTexture((old) => {
                old?.dispose();
                return tex;
                });
            } catch (err) {
                console.error("html2canvas failed:", err);
            }
            
        };

        void convertDomToCanvas();
        
        const debouncedResize = debounce(() => {
            convertDomToCanvas();
        }, 100);

        window.addEventListener("resize", debouncedResize);
        return () => {
            cancelled = true;
            debouncedResize.cancel();
            window.removeEventListener("resize", debouncedResize);
        };
    }, [domEl]);

    return texture;
}

const LAMBDA = 8;
function Scene({ domEl }: { domEl: HTMLElement | null }){
    const { viewport, camera, size } = useThree();
    
    
    const matRef = useRef<THREE.ShaderMaterial>(null);
    const texture = useDomToCanvas(domEl);


    const uniforms = useMemo(() => ({
        uTexture: { value: null as THREE.Texture | null},
        uAspect: { value: 1 },
        uRadius: { value: 0.5 },
        uCorrect: { value: 1.0 },
        uMouse: { value: new THREE.Vector2(0.5, 0.5) },
        uIntensity: { value: 0.7 },
        uHeight: { value: viewport.height },
        uLightDir: { value: new THREE.Vector3(0.5, 0.0, 0.866).normalize() },
    }), []);

    const materialKey = useMemo(() => Math.random(), []);
    useEffect(() => {
        if (matRef.current) matRef.current.uniforms.uHeight.value = viewport.height;
    }, [viewport.height]);

    useEffect(() => {
        const onKey = (e: KeyboardEvent) => {
            const u = matRef.current?.uniforms;
            if (e.code === "KeyC" && u) {
                u.uCorrect.value = 1 - u.uCorrect.value;
                console.log("uCorrect:", u.uCorrect.value);
            }
        };
        window.addEventListener("keydown", onKey);
        return () => window.removeEventListener("keydown", onKey);
    }, []);

    useEffect(() => {
        if (matRef.current) matRef.current.uniforms.uTexture.value = texture;
    }, [texture]);

    useEffect(() => {
        if (matRef.current) matRef.current.uniforms.uAspect.value = size.width / size.height;
    }, [size]);
    useEffect(() => {
        const cam = camera as THREE.PerspectiveCamera;
        const d = cam.position.z;
        const expected = 2 * d * Math.tan(THREE.MathUtils.degToRad(cam.fov / 2));   
        console.log("viewport.height:", viewport.height, "formula:", expected);
    
    }, [camera, viewport]);

    const target = useMemo(() => new THREE.Vector2(0.5, 0.5), []);

    useFrame((state, delta) => {
        const m = matRef.current;
        if (!m) return;
        target.set(state.pointer.x * 0.5 + 0.5, state.pointer.y * 0.5 + 0.5);
        const alpha = 1 - Math.exp(-LAMBDA * delta);
        m.uniforms.uMouse.value.lerp(target, alpha);
    });
    return (
        <>
            
           <color attach="background" args={["#0d0d0d"]} />
            <mesh>
                <planeGeometry args={[viewport.width, viewport.height, 254, 254]} />
                <shaderMaterial
                    ref={matRef}
                    key={materialKey}
                    uniforms={uniforms}
                    vertexShader={vertexShader}
                    fragmentShader={fragmentShader}
                />
            </mesh>
        </>
    )
}
export default Scene;