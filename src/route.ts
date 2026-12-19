import { Router } from "express";
import authRouter from "./app/auth/auth.route";
import userRouter  from "./app/user/user.route";
import postRouter from "./app/post/post.route";
import commentRouter from "./app/comment/comment.route";
import followRouter from "./app/follow/follow.route";
import { createHandler } from "graphql-http/lib/use/express";
import { GraphQLBoolean, GraphQLID, GraphQLInt, GraphQLObjectType, GraphQLSchema, GraphQLString } from "graphql";
import { graphQLUserType } from "./app/user/graphQl/user.type";
import { handler } from "./graphQl";
import notificationRouter from "./app/notification/notification.route";
import groupRouter from "./app/group/group.route";

import messageRouter from "./app/message/message.route";


export const router=Router()

router.use('/auth',authRouter)
router.use('/user',userRouter)

router.use("/post", postRouter);


router.use("/comment", commentRouter);
router.use("/groups", groupRouter);


router.use("/follow", followRouter);

router.use("/notification", notificationRouter);

router.all("/graphql",handler);


router.use("/message", messageRouter);