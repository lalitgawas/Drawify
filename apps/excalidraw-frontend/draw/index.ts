import axios from 'axios';
import { HTTP_BACKEND } from '@/config';
import { requestToBodyStream } from 'next/dist/server/body-streams';
import { constants } from 'buffer';

type Shape = {
    type: "rect";
    x: number;
    y: number;
    width: number;
    height: number;
} | {
    type: "circle";
    centreX: number;
    centreY: number;
    radius: number;
}

export default async function initDraw(canvas: HTMLCanvasElement, { roomId }: { roomId: string }, socket: WebSocket) {
    const ctx = canvas.getContext("2d")

    const data = JSON.stringify(roomId)

    console.log("hello there")
    console.log(data)

    let existingShapes: Shape[] = await getExistingShapes(data);

    console.log(existingShapes)
    
    if (!ctx) {
        return
    }

    socket.onmessage = (event) => {
        const message = JSON.parse(event.data)

        if (message.type === "chat") {
            const parsedShape = JSON.parse(message.message)
            existingShapes.push(parsedShape.shape)
            clearCanvas(ctx, canvas, existingShapes)
        }
    }

    ctx.fillRect(0, 0, canvas.width, canvas.height)


    clearCanvas(ctx, canvas, existingShapes)
    let clicked = false;
    let startX = 0;
    let startY = 0;

    canvas.addEventListener("mousedown", (e) => {
        clicked = true
        startX = e.clientX
        startY = e.clientY
    })

    canvas.addEventListener("mouseup", (e) => {
        clicked = false
        let width = e.clientX - startX
        let height = e.clientY - startY

        const shape: Shape = {
            type: "rect",
            x: startX,
            y: startY,
            width,
            height
        }

        existingShapes.push(shape)

        socket.send(JSON.stringify({
            type: "chat",
            message: JSON.stringify({
                shape
            }),
            roomId
        }))
    })

    canvas.addEventListener("mousemove", (e) => {
        if (clicked) {
            let width = e.clientX - startX
            let height = e.clientY - startY
            clearCanvas(ctx, canvas, existingShapes);
            ctx.strokeStyle = "rgba(255,255,255)"
            ctx.strokeRect(startX, startY, width, height)
        }
    })
}

function clearCanvas(ctx: CanvasRenderingContext2D, canvas: HTMLCanvasElement, existingShapes: Shape[]) {
    ctx.clearRect(0, 0, canvas.width, canvas.height)
    ctx.fillRect(0, 0, canvas.width, canvas.height)

    existingShapes.map((shape) => {
        if (shape.type === 'rect') {
            ctx.strokeStyle = "rgba(255,255,255)"
            ctx.strokeRect(shape.x, shape.y, shape.width, shape.height)
        }
    })
}

async function getExistingShapes(roomId: string) {

    const res = await axios.get(`${HTTP_BACKEND}/chats/${roomId}`)
    const messages = res.data.messages;

    console.log(messages)

    const shapes = messages.map((x: { message: string }) => {
        const messageData = JSON.parse(x.message)
        return messageData.shape;
    })

    return shapes;
}