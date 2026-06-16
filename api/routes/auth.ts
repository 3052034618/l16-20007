import { Router, type Request, type Response } from 'express';
import { store } from '../data/store.js';

const router = Router();

router.post('/login', async (req: Request, res: Response): Promise<void> => {
  try {
    const { email } = req.body;
    if (!email) {
      res.status(400).json({
        success: false,
        message: '邮箱不能为空',
      });
      return;
    }

    const user = store.getUserByEmail(email);
    if (!user) {
      const allUsers = store.getUsers();
      if (allUsers.length > 0) {
        res.status(200).json({
          success: true,
          data: {
            user: allUsers[0],
            token: `mock-token-${allUsers[0].id}-${Date.now()}`,
          },
        });
        return;
      }
      res.status(401).json({
        success: false,
        message: '用户不存在',
      });
      return;
    }

    res.status(200).json({
      success: true,
      data: {
        user,
        token: `mock-token-${user.id}-${Date.now()}`,
      },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: '登录失败',
    });
  }
});

router.post('/logout', async (req: Request, res: Response): Promise<void> => {
  res.status(200).json({
    success: true,
    message: '登出成功',
  });
});

export default router;
