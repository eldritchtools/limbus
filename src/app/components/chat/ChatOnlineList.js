import { useMemo } from "react";

import styles from "./ChatWidget.module.css";

export default function ChatOnlineList({ rooms, activeRoomId }) {
    const list = useMemo(() => {
        const room = rooms[activeRoomId];
        if (!room || room.status !== "connected") return [];

        const list = [];
        let hidden = 0;
        room.onlineList.forEach(x => {
            const parts = x.split(":");
            if (parts.length === 1) hidden += 1;
            else list.push(parts.slice(1).join(":"))
        })

        list.sort();
        if (hidden > 0) list.push(`+${hidden} Hidden User${hidden > 1 ? "s" : ""}`);
        return list;
    }, [rooms, activeRoomId])

    if (!list.length === 0) return null;

    return <div className={styles.roomList} style={{ gap: "0.1rem" }}>
        <span style={{ textAlign: "center", fontSize: "1.1rem", fontWeight: "bold" }}>Online List</span>
        <span className="sub-text" style={{ textAlign: "center" }}>This list may not always be completely accurate.</span>
        {list.map((x, i) => <span key={i}>{x}</span>)}
    </div>;
}
