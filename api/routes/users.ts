import { Router, type Request, type Response } from 'express';
import { store } from '../data/store.js';

const router = Router();

router.get('/me', async (req: Request, res: Response): Promise<void> => {
  try {
    const userId = req.headers['x-user-id'] as string;
    if (!userId) {
      const users = store.getUsers();
      if (users.length > 0) {
        res.status(200).json({
          success: true,
          data: users[0],
        });
        return;
      }
      res.status(401).json({
        success: false,
        message: '未登录',
      });
      return;
    }

    const user = store.getUserById(userId);
    if (!user) {
      res.status(404).json({
        success: false,
        message: '用户不存在',
      });
      return;
    }

    res.status(200).json({
      success: true,
      data: user,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: '获取用户信息失败',
    });
  }
});

router.get('/', async (req: Request, res: Response): Promise<void> => {
  try {
    const users = store.getUsers();
    res.status(200).json({
      success: true,
      data: users,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: '获取用户列表失败',
    });
  }
});

router.get('/:id', async (req: Request, res: Response): Promise<void> => {
  try {
    const user = store.getUserById(req.params.id);
    if (!user) {
      res.status(404).json({
        success: false,
        message: '用户不存在',
      });
      return;
    }
    res.status(200).json({
      success: true,
      data: user,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: '获取用户信息失败',
    });
  }
});

export default router;
