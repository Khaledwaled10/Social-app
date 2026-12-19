import { Request, Response, NextFunction } from "express";
import { inject, injectable } from "tsyringe";
import { GroupService } from "../service/group.service";
import { TOKENS } from "../../../common/di/tokens";

@injectable()
export class GroupController {
  constructor(
    @inject(TOKENS.GroupService)
    private groupService: GroupService
  ) {}

  createGroup = async (
    req: Request,
    res: Response,
    next: NextFunction
  ) => {
    try {

      const userId = req.user?.id;

      const group = await this.groupService.createGroup(
        userId,
        req.body
      );

      return res.status(201).json({
        success: true,
        message: "Group created successfully",
        data: group,
      });
    } catch (error) {
      next(error);
    }
  };

  getGroups = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const userId = req.user?.id;

    if (!userId) {
      return res.status(401).json({
        success: false,
        message: "Unauthorized",
      });
    }

    const groups = await this.groupService.getGroups(userId);

    return res.status(200).json({
      success: true,
      message: "Groups fetched successfully",
      data: groups,
    });
  } catch (error) {
    next(error);
  }
};




getSpecificGroup = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const userId = req.user?.id;

    if (!userId) {
      return res.status(401).json({
        success: false,
        message: "Unauthorized",
      });
    }

    const { groupId } = req.params;

    const group = await this.groupService.getSpecificGroup(
      groupId as string,
      userId
    );

    return res.status(200).json({
      success: true,
      message: "Group fetched successfully",
      data: group,
    });
  } catch (error) {
    next(error);
  }
};

}