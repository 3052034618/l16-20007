import { Router, type Request, type Response } from 'express';
import { store } from '../data/store.js';

const router = Router();

router.get('/leave-types', async (req: Request, res: Response): Promise<void> => {
  try {
    const leaveTypes = store.getLeaveTypes();
    res.status(200).json({
      success: true,
      data: leaveTypes,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: '获取假期类型配置失败',
    });
  }
});

router.get('/holidays', async (req: Request, res: Response): Promise<void> => {
  try {
    const holidays = store.getHolidays();
    res.status(200).json({
      success: true,
      data: holidays,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: '获取节假日配置失败',
    });
  }
});

export default router;
