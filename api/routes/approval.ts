import { Router, type Request, type Response } from 'express';
import { getApplications } from '../services/leaveService.js';
import { approve, reject } from '../services/approvalService.js';

const router = Router();

router.get('/pending', async (req: Request, res: Response): Promise<void> => {
  try {
    const approverId = (req.headers['x-user-id'] as string) || 'u003';
    const applications = getApplications({ approverId, status: 'pending' });
    res.status(200).json({
      success: true,
      data: applications,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: '获取待审批列表失败',
    });
  }
});

router.get('/history', async (req: Request, res: Response): Promise<void> => {
  try {
    const approverId = (req.headers['x-user-id'] as string) || 'u003';
    const applications = getApplications({ approverId });
    const filtered = applications.filter((app) =>
      app.approvals.some(
        (ap) => ap.approverId === approverId && ap.status !== 'pending',
      ),
    );
    res.status(200).json({
      success: true,
      data: filtered,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: '获取已审批列表失败',
    });
  }
});

router.post('/:id/approve', async (req: Request, res: Response): Promise<void> => {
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

router.post('/:id/reject', async (req: Request, res: Response): Promise<void> => {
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
