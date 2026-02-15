import { NextFunction, Request, Response } from "express"
import jwt from "jsonwebtoken";
import { JWT_SECRET } from "@repo/backend-common/config";

export const middleware = (req: Request, res: Response, next: NextFunction) => {
    const token = req.headers["authorization"] ?? "";

    const decoded = jwt.verify(token, JWT_SECRET);

    if(decoded){
        // @ts-ignore
        req.username = decoded.username;
        next()
    }else{
        res.status(403).json({
            message:"unauthorizised" 
        })
    }
}