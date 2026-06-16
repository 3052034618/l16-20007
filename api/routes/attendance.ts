import { Router, type Request, type Response } from 'express';
import {
  checkIn,
  getRecords,
  getCalendarData,
  getExceptions,
  createMakeupRequest,
  approveMakeup,
  relateLeaveToException,
  detectAndCreateExceptions,
} from '../services/attendanceService.js';
import { store } from '../data/store.js';

const router = Router();

router.post('/checkin', async (req: Request, res: Response): Promise<void> => {
  try {
    const userId = (req.headers['x-user-id'] as string) || 'u001';
    const { type, time } = req.body;

    if (!type || (type !== 'checkin' && type !== 'checkout')) {
      res.status(400).json({
        success: false,
        message: '打卡类型错误',
      });
      return;
    }

    const result = checkIn(userId, type, time);

    if (!result.success) {
      res.status(400).json(result);
      return;
    }

    res.status(200).json({
      success: true,
      data: result.record,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: '打卡失败',
    });
  }
});

router.get('/records', async (req: Request, res: Response): Promise<void> => {
  try {
    const userId = (req.headers['x-user-id'] as string) || 'u001';
    const { startDate, endDate } = req.query;

    const now = new Date();
    const defaultEnd = now.toISOString().slice(0, 10);
    const twoWeeksAgo = new Date(now.getTime() - 14 * 24 * 60 * 60 * 1000);
    const defaultStart = twoWeeksAgo.toISOString().slice(0, 10);

    const s = (startDate as string) || defaultStart;
    const e = (endDate as string) || defaultEnd;

    const records = getRecords(userId, s, e);
    res.status(200).json({
      success: true,
      data: records,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: '获取打卡记录失败',
    });
  }
});

router.get('/calendar', async (req: Request, res: Response): Promise<void> => {
  try {
    const userId = (req.headers['x-user-id'] as string) || 'u001';
    const { year, month } = req.query;

    const now = new Date();
    const targetYear = year ? parseInt(year as string, 10) : now.getFullYear();
    const targetMonth = month ? parseInt(month as string, 10) : now.getMonth() + 1;

    const data = getCalendarData(userId, targetYear, targetMonth);
    res.status(200).json({
      success: true,
      data,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: '获取考勤日历失败',
    });
  }
});

router.get('/exceptions', async (req: Request, res: Response): Promise<void> => {
  try {
    const userId = (req.headers['x-user-id'] as string) || 'u001';
    const { resolved } = req.query;

    const exceptions = getExceptions(
      userId,
      resolved !== undefined ? resolved === 'true' : undefined,
    );
    res.status(200).json({
      success: true,
      data: exceptions,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: '获取考勤异常失败',
    });
  }
});

router.post('/makeup', async (req: Request, res: Response): Promise<void> => {
  try {
    const userId = (req.headers['x-user-id'] as string) || 'u001';
    const { exceptionId, missedType, actualTime, reason } = req.body;

    if (!exceptionId || !missedType || !actualTime) {
      res.status(400).json({
        success: false,
        message: '参数不完整',
      });
      return;
    }

    const result = createMakeupRequest(
      userId,
      exceptionId,
      missedType as 'checkin' | 'checkout',
      actualTime,
      reason || '',
    );

    if (!result.success) {
      res.status(400).json(result);
      return;
    }

    res.status(201).json({
      success: true,
      data: result.request,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: '提交补卡申请失败',
    });
  }
});

router.post('/makeup/:id/approve', async (req: Request, res: Response): Promise<void> => {
  try {
    const approverId = (req.headers['x-user-id'] as string) || 'u003';

    const result = approveMakeup(req.params.id, approverId, true);

    if (!result.success) {
      res.status(400).json(result);
      return;
    }

    res.status(200).json({
      success: true,
      data: result.request,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: '审批补卡失败',
    });
  }
});

router.post('/exceptions/:id/relate-leave', async (req: Request, res: Response): Promise<void> => {
  try {
    const { leaveApplicationId } = req.body;

    if (!leaveApplicationId) {
      res.status(400).json({
        success: false,
        message: '请假申请ID不能为空',
      });
      return;
    }

    const result = relateLeaveToException(req.params.id, leaveApplicationId);

    if (!result.success) {
      res.status(400).json(result);
      return;
    }

    res.status(200).json({
      success: true,
      message: '关联成功',
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: '关联请假失败',
    });
  }
});

router.post('/detect-exceptions', async (req: Request, res: Response): Promise<void> => {
  try {
    const userId = (req.headers['x-user-id'] as string) || 'u001';
    const { date } = req.body;

    if (!date) {
      res.status(400).json({
        success: false,
        message: '日期不能为空',
      });
      return;
    }

    detectAndCreateExceptions(userId, date);
    res.status(200).json({
      success: true,
      message: '异常检测完成',
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: '异常检测失败',
    });
  }
});

router.get('/makeup-requests', async (req: Request, res: Response): Promise<void> => {
  try {
    const userId = (req.headers['x-user-id'] as string) || 'u001';
    const requests = store.getMakeupRequestsByUser(userId);
    res.status(200).json({
      success: true,
      data: requests,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: '获取补卡申请失败',
    });
  }
});

export default router;
