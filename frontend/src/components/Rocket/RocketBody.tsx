import { useGLTF } from "@react-three/drei";
import { useMemo } from "react";
import * as THREE from "three";

interface Props {
    model?: string;
}

export default function RocketBody({
    model = "/models/rocket.glb",
}: Props) {

    const { scene } = useGLTF(model);

    const rocket = useMemo(() => {

        const clone = scene.clone(true);

        //----------------------------------
        // Compute bounding box
        //----------------------------------

        const box = new THREE.Box3().setFromObject(clone);

        const center = new THREE.Vector3();

        const size = new THREE.Vector3();

        box.getCenter(center);
        box.getSize(size);

        //----------------------------------
        // Center model
        //----------------------------------

        clone.position.sub(center);

        //----------------------------------
        // Normalize height
        //----------------------------------

        const desiredHeight = 0.25;

        const scale = desiredHeight / size.y;

        clone.scale.setScalar(scale);

        //----------------------------------
        // Shadows
        //----------------------------------

        clone.traverse((child) => {

            if (child instanceof THREE.Mesh) {

                child.castShadow = true;
                child.receiveShadow = true;

            }

        });

        return clone;

    }, [scene]);

    return (

        <primitive
            object={rocket}
        />

    );

}

useGLTF.preload("/models/rocket.glb");