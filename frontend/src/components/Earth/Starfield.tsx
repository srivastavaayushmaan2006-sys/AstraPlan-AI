import { Stars } from "@react-three/drei";

export default function StarsField() {

    return (

        <Stars
            radius={120}
            depth={80}
            count={10000}
            factor={5}
            saturation={0}
            fade
        />

    );

}