'use client'

import { useEffect,useRef, useState } from "react"
import initDraw from "@/draw"
import { WS_URL } from "@/config";
import { Canvas } from "./Canvas";
    
export function RoomCanvas({roomId}:{roomId:string}){

    const [socket,setSocket] = useState<WebSocket | null>(null);

    useEffect(() => {
        const ws = new WebSocket(`${WS_URL}?token=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VySWQiOiJlNGRlYzcyNi1hZDQyLTQ3ZWMtOGQ5YS04NTNiMTYxN2Y3OGIiLCJpYXQiOjE3NzEzMzkzOTd9.nSqcxr8mDhF-iCig2iY3NAMZe-CBHXQO7zMb8cgykP4`)

        ws.onopen = () => {
            setSocket(ws);
            ws.send(JSON.stringify({
                type:"join_room",
                roomId
            }))
        }
    },[])

    if(!socket){
        return <div>
            conecting to server ....
        </div>
    }
    
    return (
        <div>
            <Canvas roomId = {roomId} socket = {socket} />
        </div>
    )
}