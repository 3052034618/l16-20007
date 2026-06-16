import { Router, type Request, type Response } from 'express';
import { getLeaveStats, getAttendanceStats } from '../services/statsService.js';

const router = Router();

router.get('/leave', async (req: Request, res: Response): Promise<void> => {
  try {
    const userId = (req.headers['x-user-id'] as string) || undefined;
    const { year, month } = req.query;

    const stats = getLeaveStats({
      userId,
      year: year ? parseInt(year as string, 10) : undefined,
      month: month ? parseInt(month as string, 10) : undefined,
    });

    res.status(200).json({
      success: true,
      data: stats,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: '获取请假统计失败',
    });
  }
});

router.get('/attendance', async (req: Request, res: Response): Promise<void> => {
  try {
    const userId = (req.headers['x-user-id'] as string) || undefined;
    const { year, month } = req.query;

    const stats = getAttendanceStats({
      userId,
      year: year ? parseInt(year as string, 10) : undefined,
      month: month ? parseInt(month as string, 10) : undefined,
    });

    res.status(200).json({
      success: true,
      data: stats,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: '获取考勤统计失败',
    });
  }
});

export default router;
