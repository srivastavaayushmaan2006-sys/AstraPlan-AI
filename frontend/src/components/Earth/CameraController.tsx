import { useEffect } from "react";
import { useThree } from "@react-three/fiber";

import type { Vector3 } from "../../types/simulation";

interface Props {
    position: Vector3;
    target: Vector3;
}

export default function CameraController({ position, target }: Props) {
    const { camera } = useThree();

    useEffect(() => {
        camera.position.lerp({ x: position[0], y: position[1], z: position[2] }, 0.12);
        camera.lookAt(...target);
    }, [camera, position, target]);

    return null;
}
