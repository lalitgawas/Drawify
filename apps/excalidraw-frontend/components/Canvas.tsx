'use client'

import initDraw from "@/draw"
import { Socket } from "dgram"
import { useEffect, useRef } from "react"

type CanvasProps = {
    roomId:string,
    socket:WebSocket
}


export function Canvas({roomId, socket}:CanvasProps) {

    const canvasRef = useRef<HTMLCanvasElement>(null)

    useEffect(() => {
        if (canvasRef.current) {
            initDraw(canvasRef.current, {roomId},socket)
        }
    }, [canvasRef])

    return (
        <div>
            <canvas ref={canvasRef} width={2000} height={1000}></canvas>
        </div>
    )
}