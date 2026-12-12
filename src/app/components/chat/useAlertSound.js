import { useCallback, useEffect, useRef, useState } from "react";

import { AUDIO_ROOT } from "@/app/paths";

export function useAlertSound(initSound, initCd) {
    const context = useRef(null);
    const buffer = useRef(null);
    const gain = useRef(null);
    const [sound, setSound] = useState(initSound);
    const cooldown = useRef(initCd);
    const lastPlayed = useRef();

    useEffect(() => {
        if (!sound || sound === "none") return;
        const audioContext = new AudioContext();
        context.current = audioContext;

        const gainNode = audioContext.createGain();
        gainNode.gain.value = alerts[sound][1];
        gainNode.connect(audioContext.destination);
        gain.current = gainNode;

        fetch(`${AUDIO_ROOT}/alerts/${sound}.wav`)
            .then(response => response.arrayBuffer())
            .then(data => audioContext.decodeAudioData(data))
            .then(decoded => {
                buffer.current = decoded;
            });

        return () => audioContext.close();
    }, [sound]);

    return [
        useCallback((ignoreCooldown = false) => {
            if (!buffer.current || !sound || sound === "none") return;

            const now = Date.now();
            if (!ignoreCooldown && now - lastPlayed.current < cooldown.current) return;
            lastPlayed.current = now;

            if (context.current.state === "suspended") {
                context.current.resume();
            }

            const source = context.current.createBufferSource();
            source.buffer = buffer.current;
            source.connect(gain.current);
            source.start();
        }, [sound, cooldown]),
        setSound,
        x => { cooldown.current = x; }
    ];
}

export const alerts = {
    "none": ["None", 0],
    "turn_start": ["Turn Start", 0.25],
    "coin": ["Coin", 0.4],
    "mouse_over_1": ["Mouse Over 1", 0.5],
    "mouse_over_2": ["Mouse Over 2", 0.5],
    "danteh": ["Danteh", 1],
    "ding": ["Ding", 1],
    "don_alert": ["GWANLIJA NARI", 0.25],
    "gwanlija-nari-short": ["GWANLIJA NARI (short)", 0.25],
    "wh_alert": ["HE HE HA HA", 0.35],
    "ff_alert": ["AAAAAAA", 0.35],
    "dojabi": ["DOJABI", 0.5],
    "oi-lucio": ["OI LUCIO", 0.75],
    "cha-maganera": ["CHA MAGANERA", 0.5],
    "iri-wara": ["IRI WARA", 0.5],
}

export const cds = {
    "None": 0,
    "0.5s": 500,
    "1s": 1000,
    "2s": 2000,
    "3s": 3000,
    "5s": 5000,
    "10s": 10000,
    "30s": 30000,
    "1m": 60000,
    "5m": 300000,
    "10m": 600000
}