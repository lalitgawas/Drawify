import dotenv from "dotenv";

dotenv.config({
  path: "../../packages/db/.env",
});

import express  from "express";
import jwt from "jsonwebtoken";
import { JWT_SECRET } from "@repo/backend-common/config";
import {SigninSchema,CreateRoomSchema,CreateUserSchema} from "@repo/common/types"
import {prisma} from "@repo/db/client"
import { middleware } from "./middleware";
import cors from "cors"

const app = express();
app.use(express.json());
app.use(cors());

app.post("/signup", async (req,res) => {

  const parsedData = CreateUserSchema.safeParse(req.body);

  if (!parsedData.success) {
    return res.status(400).json({ 
      message: "Invalid input" 
    });
  }
  try{
    console.log(process.env.DATABASE_URL);
   const user = await prisma.user.create({
    data : {
      email: parsedData.data.username,
      // hash pwd
      password: parsedData.data.password,
      name: parsedData.data.name
    }
  });
  res.json({
    user:user.id
  })

  }catch(e){
    res.status(411).json({
      message:"already exists"
    })
  }

})

app.post("/signin",async (req,res) =>{
  const parsedData = SigninSchema.safeParse(req.body);

  if(!parsedData.success){
    res.json({
      message:"invlaid inputs"
    })
    return
  }

  const user =await prisma.user.findFirst({
    where:{
      email:parsedData.data?.username,
      password:parsedData.data?.password
    }
  })

  if(!user){
    res.json({
      message:"unauthorised"
    })
    return
  }

  const token = jwt.sign({ userId:user.id }, JWT_SECRET);

  res.json({
    token
  })
  
})

app.post("/room",middleware, async (req,res) => {

  const parsedData = CreateRoomSchema.safeParse(req.body)

  if(!parsedData.success){
    res.json({
      message:"invalid inputs"
    })
    return
  }

  // @ts-ignore
  const userId=req.userId
  console.log(userId)

  try{
    const room = await prisma.room.create({
    data:{
      slug:parsedData.data.name,
      adminId:userId
    }
  })
  res.json({
    room:room.id
  })
  }catch(e){
    res.json({
      message:"room exista already"
    })
  }

  
})

app.get("/chats/:roomId", async (req, res) => {
    try {

        const roomId = Number(JSON.parse(req.params.roomId));
        console.log("inside http")
        console.log(roomId)
        console.log(req.params)
        const messages = await prisma.chat.findMany({
            where: {
                roomId:roomId
            },
            orderBy: {
                id: "desc"
            },
            take: 1000
        });

        res.json({
            messages
        })
    } catch(e) {
        console.log(e);
        res.json({
            messages: []
        })
    }
    
})

app.get("/room/:slug", async (req, res) => {
    const slug = req.params.slug;
    const room = await prisma.room.findFirst({
        where: {
            slug
        }
    });

    res.json({
        room
    })
})


app.listen(3002, () => {
  console.log("listening on port 3002");
});

