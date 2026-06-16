import { Router, type Request, type Response } from 'express';
import { store } from '../data/store.js';
import {
  createApplication,
  getApplications,
  getApplicationDetail,
} from '../services/leaveService.js';
import { approve, reject } from '../services/approvalService.js';
import { getQuotasByUser, getQuotaLogs } from '../services/quotaService.js';

const router = Router();

router.get('/quotas', async (req: Request, res: Response): Promise<void> => {
  try {
    const userId = (req.headers['x-user-id'] as string) || 'u001';
    const quotas = getQuotasByUser(userId);
    res.status(200).json({
      success: true,
      data: quotas,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: '获取假期额度失败',
    });
  }
});

router.get('/quota-logs', async (req: Request, res: Response): Promise<void> => {
  try {
    const userId = (req.headers['x-user-id'] as string) || 'u001';
    const logs = getQuotaLogs(userId);
    res.status(200).json({
      success: true,
      data: logs,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: '获取额度变更流水失败',
    });
  }
});

router.post('/applications', async (req: Request, res: Response): Promise<void> => {
  try {
    const userId = (req.headers['x-user-id'] as string) || 'u001';
    const { leaveTypeId, startDate, endDate, startTime, endTime, reason } = req.body;

    if (!leaveTypeId || !startDate || !endDate || !startTime || !endTime) {
      res.status(400).json({
        success: false,
        message: '参数不完整',
      });
      return;
    }

    const result = createApplication(userId, {
      leaveTypeId,
      startDate,
      endDate,
      startTime,
      endTime,
      reason: reason || '',
    });

    if (!result.success) {
      res.status(400).json(result);
      return;
    }

    res.status(201).json({
      success: true,
      data: result.application,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: '提交请假申请失败',
    });
  }
});

router.get('/applications', async (req: Request, res: Response): Promise<void> => {
  try {
    const { userId, status, approverId } = req.query;
    const currentUserId = (req.headers['x-user-id'] as string) || 'u001';

    const applications = getApplications({
      userId: (userId as string) || currentUserId,
      status: status as string | undefined,
      approverId: approverId as string | undefined,
    });

    res.status(200).json({
      success: true,
      data: applications,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: '获取请假申请列表失败',
    });
  }
});

router.get('/applications/:id', async (req: Request, res: Response): Promise<void> => {
  try {
    const application = getApplicationDetail(req.params.id);
    if (!application) {
      res.status(404).json({
        success: false,
        message: '申请不存在',
      });
      return;
    }
    res.status(200).json({
      success: true,
      data: application,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: '获取请假申请详情失败',
    });
  }
});

router.post('/applications/:id/approve', async (req: Request, res: Response): Promise<void> => {
  try {
    const approverId = (req.headers['x-user-id'] as string) || 'u003';
    const { comment } = req.body;

    const result = approve(req.params.id, approverId, comment || '');

    if (!result.success) {
      res.status(400).json(result);
      return;
    }

    res.status(200).json({
      success: true,
      data: result.application,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: '审批失败',
    });
  }
});

router.post('/applications/:id/reject', async (req: Request, res: Response): Promise<void> => {
  try {
    const approverId = (req.headers['x-user-id'] as string) || 'u003';
    const { comment } = req.body;

    const result = reject(req.params.id, approverId, comment || '');

    if (!result.success) {
      res.status(400).json(result);
      return;
    }

    res.status(200).json({
      success: true,
      data: result.application,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: '审批失败',
    });
  }
});

export default router;
