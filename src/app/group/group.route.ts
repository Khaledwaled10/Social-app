import { Router } from "express";
import { guard } from "../../common/auth/guard";
import { container } from "tsyringe";
import { GroupController } from "./controller/group.controller";
import { TOKENS } from "../../common/di/tokens";

const groupRouter = Router();
const groupController = container.resolve<GroupController>(
  TOKENS.GroupController
);

groupRouter.post(
  "/",
  guard,
  groupController.createGroup
);

groupRouter.get("/", guard, groupController.getGroups);


groupRouter.get("/:groupId", guard, groupController.getSpecificGroup);
export default groupRouter;