import { useCallback, useEffect, useMemo, useRef, useState } from "react";

import ChatButton from "./ChatButton";
import ChatEntries from "./ChatEntries";
import ChatHeader from "./ChatHeader";
import ChatInput from "./ChatInput";
import ChatOnlineList from "./ChatOnlineList";
import ChatRooms from "./ChatRooms";
import styles from "./ChatWidget.module.css";
import { useRealtime } from "../realtime/RealtimeProvider";
import useRealtimeClientId from "../realtime/useRealtimeClientId";
import { useSiteCustomization } from "../SiteCustomizationProvider";
import ChatSettings from "./ChatSettings";
import { useAlertSound } from "./useAlertSound";
import { extractRoomPrefix } from "../realtime/realtimeUtil";

import { triggerChatJoinGAEvent, triggerChatMessageGAEvent } from "@/app/lib/gaEvents";
import useLocalState from "@/app/lib/useLocalState";

const GLOBAL_CHAT_ID = "global:lobby";

export const CHAT_WIDGET_VIEWS = {
    CHAT: "chat",
    ONLINE: "online",
    ROOMS: "rooms",
    SETTINGS: "settings"
}

function appendEntry(type, room, newEntry, nextEntryIdRef) {
    if (type === "message") {
        const lastMessage = room.entries.findLast(x => x.type === "message");
        if (!lastMessage || lastMessage.participantId !== newEntry.participant_id) {
            room.entries.push({
                type: "author",
                id: `author:${newEntry.id}`,
                displayName: newEntry.display_name,
                timestamp: newEntry.sent_at,
                isDeveloper: newEntry.is_developer,
                participantId: newEntry.participant_id.split(":")[0].slice(-4)
            });

            room.usernames.add(newEntry.display_name);
        }

        room.entries.push({
            type: "message",
            id: newEntry.id,
            displayName: newEntry.display_name,
            text: newEntry.text,
            timestamp: newEntry.sent_at,
            participantId: newEntry.participant_id
        });
    }

    if (type === "system") {
        room.entries.push({
            type: "system",
            text: newEntry
        });
    }
}

function ChatResizeHandle({ width, height, onResize, onResizeEnd }) {
    const handlePointerDown = event => {
        event.preventDefault();
        event.currentTarget.setPointerCapture(event.pointerId);

        const startX = event.clientX;
        const startY = event.clientY;
        const startWidth = width;
        const startHeight = height;

        const handlePointerMove = event => {
            onResize({
                width: Math.max(100, startWidth - (event.clientX - startX)),
                height: Math.max(150, startHeight - (event.clientY - startY))
            });
        };

        const handlePointerUp = event => {
            const finalWidth = Math.max(100, startWidth - (event.clientX - startX));
            const finalHeight = Math.max(150, startHeight - (event.clientY - startY));

            onResizeEnd({ width: finalWidth, height: finalHeight });

            event.currentTarget.releasePointerCapture(event.pointerId);
            event.currentTarget.removeEventListener("pointermove", handlePointerMove);
            event.currentTarget.removeEventListener("pointerup", handlePointerUp);
        };

        event.currentTarget.addEventListener("pointermove", handlePointerMove);
        event.currentTarget.addEventListener("pointerup", handlePointerUp);
    };

    return <button type="button" className={styles.resizeHandle} onPointerDown={handlePointerDown} aria-label="Resize chat" />;
}

function ChatMoveHandle({ right, bottom, onMove, onMoveEnd }) {
    const handlePointerDown = event => {
        event.preventDefault();
        event.currentTarget.setPointerCapture(event.pointerId);

        const startX = event.clientX;
        const startY = event.clientY;
        const startRight = right;
        const startBottom = bottom;

        const getPosition = event => {
            const rect = event.currentTarget.closest("[data-chat-widget]").getBoundingClientRect();

            return {
                right: Math.max(0, Math.min(window.innerWidth - rect.width, startRight - (event.clientX - startX))),
                bottom: Math.max(0, Math.min(window.innerHeight - rect.height, startBottom - (event.clientY - startY)))
            };
        };

        const handlePointerMove = event => {
            onMove(getPosition(event));
        };

        const handlePointerUp = event => {
            onMoveEnd(getPosition(event));

            event.currentTarget.releasePointerCapture(event.pointerId);
            event.currentTarget.removeEventListener("pointermove", handlePointerMove);
            event.currentTarget.removeEventListener("pointerup", handlePointerUp);
        };

        event.currentTarget.addEventListener("pointermove", handlePointerMove);
        event.currentTarget.addEventListener("pointerup", handlePointerUp);
    };

    return <button type="button" className={styles.moveHandle} onPointerDown={handlePointerDown} aria-label="Move chat" />;
}

export default function ChatWidget({ username }) {
    const { room, chat } = useRealtime();
    const { getCustomizationValue, setCustomizationValues } = useSiteCustomization();
    const [view, setView] = useState(CHAT_WIDGET_VIEWS.CHAT);
    const [expanded, setExpanded] = useState(false);
    const [activeRoomId, setActiveRoomId] = useState(GLOBAL_CHAT_ID);
    const [displayName, setDisplayName] = useLocalState("chatDisplayName", username ?? "Guest");
    const [hidden, setHidden] = useLocalState("chatHidden", false);
    const [unavailable, setUnavailable] = useState(false);
    const clientId = useRealtimeClientId();
    const [resizeMode, setResizeMode] = useState(false);
    const [moveMode, setMoveMode] = useState(false);
    const [playChatAlert, setChatAlertBase, setChatAlertCd] =
        useAlertSound(getCustomizationValue("chatAlertSound"), getCustomizationValue("chatAlertCd") ?? 0);
    const [playMentionAlert, setMentionAlertBase, setMentionAlertCd] =
        useAlertSound(getCustomizationValue("mentionAlertSound"), getCustomizationValue("mentionAlertCd") ?? 0);

    const chatAlert = useMemo(() => ({
        play: playChatAlert,
        sound: getCustomizationValue("chatAlertSound"),
        setSound: x => {
            setCustomizationValues({ chatAlertSound: x });
            setChatAlertBase(x);
        },
        cd: getCustomizationValue("chatAlertCd") ?? 0,
        setCd: x => {
            setCustomizationValues({ chatAlertCd: x });
            setChatAlertCd(x);
        }
    }), [getCustomizationValue, setCustomizationValues, playChatAlert, setChatAlertBase, setChatAlertCd])

    const mentionAlert = useMemo(() => ({
        play: playMentionAlert,
        sound: getCustomizationValue("mentionAlertSound"),
        setSound: x => {
            setCustomizationValues({ mentionAlertSound: x });
            setMentionAlertBase(x);
        },
        cd: getCustomizationValue("mentionAlertCd") ?? 0,
        setCd: x => {
            setCustomizationValues({ mentionAlertCd: x });
            setMentionAlertCd(x);
        }
    }), [getCustomizationValue, setCustomizationValues, playMentionAlert, setMentionAlertBase, setMentionAlertCd])

    const chatWidth = getCustomizationValue("chatWidth") ?? 360;
    const chatHeight = getCustomizationValue("chatHeight") ?? 500;
    const chatRight = getCustomizationValue("chatRight") ?? 20;
    const chatBottom = getCustomizationValue("chatBottom") ?? 20;

    const [resizeSize, setResizeSize] = useState({ width: chatWidth, height: chatHeight });
    const [anchor, setAnchor] = useState({ right: chatRight, bottom: chatBottom });

    const viewRef = useRef(view);
    const expandedRef = useRef(expanded);
    const activeRoomIdRef = useRef(activeRoomId);
    const nextEntryIdRef = useRef(1);
    const usernamesRef = useRef([]);

    useEffect(() => {
        viewRef.current = view;
    }, [view]);

    useEffect(() => {
        expandedRef.current = expanded;
    }, [expanded]);

    useEffect(() => {
        activeRoomIdRef.current = activeRoomId;
    }, [activeRoomId]);

    const [rooms, setRooms] = useState({
        [GLOBAL_CHAT_ID]: {
            id: GLOBAL_CHAT_ID,
            name: "Global Chat",
            status: "disconnected",
            unread: 0,
            subscriberId: null,
            displayName: null,
            entries: [],
            userCount: 0,
            usernames: new Set(),
            onlineList: new Set()
        }
    });

    useEffect(() => {
        usernamesRef.current = [...(rooms[activeRoomId]?.usernames ?? [])]
    }, [activeRoomId, rooms])

    function updateRoom(roomId, updater) {
        setRooms(previous => {
            const room = previous[roomId] ?
                structuredClone(previous[roomId]) :
                {
                    id: roomId,
                    name: "",
                    subscriberId: null,
                    displayName: null,
                    status: "disconnected",
                    unread: 0,
                    entries: [],
                    userCount: 0,
                    usernames: new Set(),
                    onlineList: new Set()
                }

            updater(room);

            return { ...previous, [roomId]: room };
        });
    }

    const [presenceNotifs, setPresenceNotifs] = useState([]);

    function addPresenceNotification(displayName, type) {
        const id = nextEntryIdRef.current++;

        setPresenceNotifs(list => [
            ...list,
            { id, text: `${displayName} ${type}` }
        ]);

        setTimeout(() => {
            setPresenceNotifs(list => list.filter(n => n.id !== id));
        }, 1500);
    }

    useEffect(() => {
        if (unavailable || !clientId) return;

        if (getCustomizationValue("autoConnectGlobalChat")) {
            joinChat(GLOBAL_CHAT_ID, { displayName, hidden });
        }

        const MAX_FAILURES = 3;
        const RETRY_DELAY = 5000;

        let consecutiveFailures = 0;
        let retryTimeout;

        const fetchCount = async () => {
            if (rooms[GLOBAL_CHAT_ID].status !== "disconnected") return;

            try {
                const res = await fetch(`${process.env.NEXT_PUBLIC_REALTIME_API_URL}/api/presence`);
                if (!res.ok) return;
                const json = await res.json();
                if (json.error) return;

                consecutiveFailures = 0;

                updateRoom(GLOBAL_CHAT_ID, room => {
                    room.userCount = json.rooms[GLOBAL_CHAT_ID]
                });
            } catch (err) {
                consecutiveFailures++;

                if (consecutiveFailures >= MAX_FAILURES) {
                    setUnavailable(true);
                    return;
                }

                retryTimeout = setTimeout(fetchCount, RETRY_DELAY);
            }
        }

        fetchCount();
        const id = setInterval(fetchCount, 300000);

        return () => clearInterval(id);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [clientId]);

    const joinChat = useCallback(async (roomId, { name, displayName, hidden }) => {
        let subscriberId;

        if (displayName.trim().length === 0) return;

        updateRoom(roomId, room => {
            room.status = "connecting";
            if (name) room.name = name;
        })

        try {
            subscriberId = await chat.mount(roomId, {
                displayName,
                clientId,
                hidden,
                handlers: {
                    history: payload => {
                        updateRoom(roomId, room => {
                            room.entries = [];
                            room.usernames = new Set(
                                payload.online_list.map(x => {
                                    const parts = x.split(":");
                                    if (parts.length > 1) return parts.slice(1).join(":");
                                    else return null;
                                }).filter(Boolean)
                            );
                            if (roomId === GLOBAL_CHAT_ID)
                                appendEntry("system", room,
                                    "End of history. Chat history contains the 50 most recent messages and is cleared when the server restarts for maintenance or updates."
                                );
                            payload.history.forEach(x => appendEntry("message", room, x));
                            room.userCount = payload.user_count;
                            room.onlineList = new Set(payload.online_list);
                        });
                    },

                    message: message => {
                        updateRoom(roomId, room => {
                            room.entries = [...room.entries];
                            appendEntry("message", room, message);

                            if (!expandedRef.current || activeRoomIdRef.current !== roomId || viewRef.current !== "chat")
                                room.unread++;

                            const isMention = displayName && message.text.includes(`@${displayName}`);
                            const isSender = `${clientId}:${displayName}` === message.participant_id;

                            if (!isSender) {
                                if (isMention) mentionAlert.play();
                                else chatAlert.play();
                            }
                        });
                    },

                    presence: message => {
                        const parts = message.id.split(":");
                        const username = parts.length > 1 ? parts.slice(1).join(":") : null;

                        updateRoom(roomId, room => {
                            room.userCount = message.user_count;

                            if (message.type === "joined") {
                                room.onlineList.add(message.id);
                                if (username) room.usernames.add(username);
                            } else {
                                room.onlineList.delete(message.id);
                            }
                        });

                        if (roomId !== activeRoomIdRef.current) return;
                        if (username) addPresenceNotification(username, message.type);
                    },

                    system: message => {
                        updateRoom(roomId, room => {
                            room.entries = [...room.entries];
                            appendEntry("system", room, message, nextEntryIdRef);
                        });
                    },

                    connected: () => {
                        triggerChatJoinGAEvent(extractRoomPrefix(roomId));
                        updateRoom(roomId, room => {
                            room.status = "connected";
                            room.displayName = displayName;
                        });
                        setUnavailable(false);
                    },

                    disconnected: () => {
                        updateRoom(roomId, room => {
                            room.status = "disconnected";
                        })
                    }
                }
            });
        } catch (err) {
            updateRoom(roomId, room => {
                room.status = "disconnected";
            })

            setUnavailable(true);
        }

        updateRoom(roomId, room => {
            room.subscriberId = subscriberId;
            room.unread = 0;
        });

        setActiveRoomId(roomId);
    }, [chat, clientId, chatAlert, mentionAlert]);

    const leaveChat = useCallback(async roomId => {
        const room = rooms[roomId];
        if (room?.status !== "connected") return;

        await chat.unmount(roomId, room.subscriberId);

        updateRoom(roomId, room => {
            room.status = "disconnected";
            room.subscriberId = null;
            room.unread = 0;
            room.entries = [];
            room.userCount = room.userCount - 1;
        });
    }, [rooms, chat]);

    useEffect(() => {
        const handleNewRoom = async roomId => {
            const newRoom = room.getRoomData(roomId);

            if (newRoom.autoJoinChat) {
                await joinChat(roomId, { name: newRoom.name, displayName: newRoom.displayName ?? displayName, hidden });
                setExpanded(true);
            } else {
                updateRoom(roomId, room => {
                    room.name = newRoom.name;
                    room.status = "disconnected";
                    room.unread = 0;
                });
            }
        }

        const handleRemovedRoom = async roomId => {
            await leaveChat(roomId);

            setRooms(previous => {
                const { [roomId]: room, ...rest } = previous;
                return rest;
            });

            if (activeRoomId === roomId) setActiveRoomId(Object.keys(rooms).filter(x => x !== roomId).at(-1))
        }

        const newRoomId = room.roomIds.find(x => !(x in rooms));
        if (newRoomId) {
            handleNewRoom(newRoomId);
        } else {
            const removedRoomId = Object.keys(rooms).find(x => !room.roomIds.includes(x) && x !== GLOBAL_CHAT_ID)
            if (removedRoomId) {
                handleRemovedRoom(removedRoomId);
            }
        }
    }, [room, rooms, joinChat, leaveChat, displayName, hidden, activeRoomId]);

    function resetRoomUnread(roomId) {
        updateRoom(roomId, room => {
            room.unread = 0;
        });
    }

    function switchRoom(roomId) {
        setActiveRoomId(roomId);
        resetRoomUnread(roomId);
    }

    const activeRoom = rooms[activeRoomId];

    if (!expanded)
        return <ChatButton
            style={{
                "--chat-right": `${anchor.right}px`,
                "--chat-bottom": `${anchor.bottom}px`
            }}
            onExpand={() => {
                setExpanded(true);
                setView(CHAT_WIDGET_VIEWS.CHAT);
                if (activeRoomId) resetRoomUnread(activeRoomId);
            }}
            rooms={rooms}
            activeRoom={activeRoom}
            unavailable={unavailable}
        />

    return <div className={styles.widget} data-chat-widget
        style={{
            "--chat-width": `${resizeSize.width}px`,
            "--chat-height": `${resizeSize.height}px`,
            "--chat-right": `${anchor.right}px`,
            "--chat-bottom": `${anchor.bottom}px`
        }}>

        {resizeMode && (
            <ChatResizeHandle
                width={resizeSize.width}
                height={resizeSize.height}
                onResize={setResizeSize}
                onResizeEnd={({ width, height }) => {
                    setCustomizationValues({ chatWidth: width, chatHeight: height });
                }}
            />
        )}

        {moveMode && (
            <ChatMoveHandle
                right={anchor.right}
                bottom={anchor.bottom}
                onMove={setAnchor}
                onMoveEnd={({ right, bottom }) => {
                    setCustomizationValues({ chatRight: right, chatBottom: bottom });
                }}
            />
        )}

        <ChatHeader
            view={view} rooms={rooms} activeRoom={activeRoom}
            onShowRooms={() => setView(CHAT_WIDGET_VIEWS.ROOMS)}
            onShowChat={() => { setView(CHAT_WIDGET_VIEWS.CHAT); resetRoomUnread(activeRoomId); }}
            onShowOnline={() => setView(CHAT_WIDGET_VIEWS.ONLINE)}
            onShowSettings={() => setView(CHAT_WIDGET_VIEWS.SETTINGS)}
            onCollapse={() => setExpanded(false)}
            onLeaveChat={() => leaveChat(activeRoomId)}
        />

        {view === CHAT_WIDGET_VIEWS.CHAT && (
            activeRoom.status === "connected" ?
                <>
                    <ChatEntries
                        displayName={rooms[activeRoomId].displayName}
                        entries={rooms[activeRoomId].entries}
                        presenceNotifications={presenceNotifs}
                    />
                    <ChatInput
                        usernamesRef={usernamesRef}
                        disabled={activeRoom.status !== "connected"}
                        sendMessage={async text => {
                            await chat.sendMessage(activeRoomIdRef.current, text)
                            triggerChatMessageGAEvent(extractRoomPrefix(activeRoomId));
                        }}
                    />
                </> :
                <WelcomeView
                    displayName={displayName} setDisplayName={setDisplayName} roomId={activeRoomId} room={activeRoom}
                    joinChat={joinChat} unavailable={unavailable} hidden={hidden} setHidden={setHidden}
                />
        )}

        {view === CHAT_WIDGET_VIEWS.ROOMS && (
            <ChatRooms rooms={rooms} activeRoomId={activeRoomId} onSelect={roomId => { switchRoom(roomId); setView(CHAT_WIDGET_VIEWS.CHAT); }} />
        )}

        {view === CHAT_WIDGET_VIEWS.SETTINGS && (
            <ChatSettings resizeMode={resizeMode} setResizeMode={setResizeMode} moveMode={moveMode} setMoveMode={setMoveMode}
                onResetSize={() => { setResizeSize({ width: 360, height: 500 }); }}
                onResetAnchor={() => { setAnchor({ right: 20, bottom: 20 }); }}
                chatAlert={chatAlert} mentionAlert={mentionAlert}
            />
        )}

        {view === CHAT_WIDGET_VIEWS.ONLINE &&
            <ChatOnlineList rooms={rooms} activeRoomId={activeRoomId} />
        }
    </div>
}

function WelcomeView({ displayName, setDisplayName, roomId, room, joinChat, unavailable, hidden, setHidden }) {
    return <div style={{ display: "flex", flexDirection: "column", gap: "5px", overflowY: "auto", overflowX: "hidden" }}>
        {roomId === GLOBAL_CHAT_ID ? <>
            <p style={{ margin: 0, textAlign: "center" }}>Welcome to Global Chat!</p>

            <p style={{ margin: 0 }}>
                This is a public chat room for anyone currently active on the site to ask for help or opinions or just to hang out.
            </p>

            <p style={{ margin: 0 }}>
                This is an opt-in feature, which means you will not be connected to the chat room unless you allow it.
            </p>

            <p style={{ margin: 0 }}>
                Global Chat Rules:
            </p>

            <ol style={{ margin: 0 }}>
                <li>Be respectful.</li>
                <li>Avoid spoilers.</li>
                <li>Keep things relevant to Limbus or PM.</li>
                <li>No spam.</li>
            </ol>
        </> : <>
            <p style={{ margin: 0, textAlign: "center" }}>Welcome to {room.name}!</p>

            <p style={{ margin: 0 }}>
                Join this room&apos;s chat to talk with other participants.
            </p>
        </>}

        <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: "0.5rem" }}>
            <span>Display Name:</span>
            <input
                value={displayName}
                onChange={e => setDisplayName(e.target.value)}
                placeholder="Display name"
                onKeyDown={e => {
                    if (room.status === "disconnected" && e.key === 'Enter' && displayName.trim().length > 0) joinChat(roomId, { displayName, hidden })
                }}
                style={{ maxWidth: "50%" }}
            />
        </div>

        <label style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: "0.25rem" }}>
            <input type="checkbox" checked={hidden} onChange={e => setHidden(e.target.checked)} />
            <span>Join chat as Hidden</span>
        </label>

        <button onClick={() => joinChat(roomId, { displayName, hidden })} disabled={displayName.trim().length === 0 || room.status === "connecting"} >
            {room.status === "connecting" ?
                "Connecting..." :
                "Join Chat"
            }
        </button>

        {unavailable && <span style={{ textAlign: "center" }}>Chat is temporarily unavailable.<br />Please try again later.</span>}
    </div>;
}
