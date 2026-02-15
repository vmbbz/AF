/// <reference types="vite/client" />
import { ThreeElements } from '@react-three/fiber';

declare global {
    interface Window {
        solana: any;
        Buffer: any;
        global: any;
    }
}

declare module 'react' {
    namespace JSX {
        interface IntrinsicElements extends ThreeElements { }
    }
}

declare module 'react-dom/client';
