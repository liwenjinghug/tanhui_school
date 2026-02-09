const express = require('express');
const mysql = require('mysql2');
const cors = require('cors');
const bodyParser = require('body-parser');

const app = express();
app.use(cors());
app.use(bodyParser.json());

// ==========================================
// 1. 配置数据库连接
// ==========================================
const db = mysql.createConnection({
    host: 'localhost',
    user: 'root',          // 数据库账号
    password: '123456',    // 数据库密码
    database: '低碳'        // 数据库名称
});

// 保持连接活跃并检查连接状态
db.connect(err => {
    if (err) {
        console.error('❌ 数据库连接失败:', err.message);
        console.log('请检查：\n1. Navicat里数据库名是不是叫"低碳"？\n2. 密码是不是123456？\n3. MySQL服务是否已启动？');
    } else {
        console.log('✅ 数据库连接成功！');
    }
});

// ==========================================
// 2. 接口定义
// ==========================================

/**
 * 接口 1: 用户登录/注册
 * 功能: 首次登录插入数据，非首次更新头像昵称，并返回用户信息
 */
app.post('/api/login', (req, res) => {
    const { openid, nickname, avatarUrl } = req.body;

    // 插入或更新用户 (ON DUPLICATE KEY UPDATE)
    const sql = `
        INSERT INTO sys_user (openid, nickname, avatar_url) VALUES (?, ?, ?)
            ON DUPLICATE KEY UPDATE nickname = ?, avatar_url = ?
    `;

    db.query(sql, [openid, nickname, avatarUrl, nickname, avatarUrl], (err, result) => {
        if (err) {
            console.error('登录写入失败:', err);
            return res.status(500).send(err);
        }

        // 写入成功后，查询该用户的最新信息（包含积分）返回给前端
        db.query('SELECT * FROM sys_user WHERE openid = ?', [openid], (err, users) => {
            if (err) return res.status(500).send(err);
            res.json(users[0]);
        });
    });
});

/**
 * 接口 2: 获取今日低碳任务记录
 * 功能: 在首页显示今天做了哪些任务
 */
app.get('/api/home/tasks', (req, res) => {
    const { openid } = req.query;

    // 第一步：先通过 openid 找到用户 ID
    db.query('SELECT id FROM sys_user WHERE openid = ?', [openid], (err, users) => {
        if (err || users.length === 0) return res.json([]);

        const userId = users[0].id;

        // 第二步：查询 user_task_log 表中今天的记录
        const sql = `
            SELECT task_name, points_earned, DATE_FORMAT(create_time, '%H:%i') as time
            FROM user_task_log
            WHERE user_id = ? AND date_str = CURDATE()
            ORDER BY create_time DESC
        `;

        db.query(sql, [userId], (err, tasks) => {
            if (err) return res.status(500).send(err);
            res.json(tasks);
        });
    });
});

/**
 * 接口 3: 更新用户信息
 * 功能: 个人中心修改头像或昵称时调用
 */
app.post('/api/updateUser', (req, res) => {
    const { openid, field, value } = req.body;

    console.log(`收到更新请求: 用户[${openid}] 修改 [${field}] 为 [${value}]`);

    if (!openid || !field || !value) {
        return res.status(400).json({ error: '参数不完整' });
    }

    // 字段映射：前端驼峰命名 -> 数据库下划线命名
    let dbColumn = '';
    if (field === 'avatarUrl') {
        dbColumn = 'avatar_url';
    } else if (field === 'nickName') {
        dbColumn = 'nickname';
    } else {
        return res.status(400).json({ error: '不支持修改该字段' });
    }

    // 执行更新 SQL
    const sql = `UPDATE sys_user SET ${dbColumn} = ? WHERE openid = ?`;

    db.query(sql, [value, openid], (err, result) => {
        if (err) {
            console.error('更新用户信息失败:', err);
            return res.status(500).json({ error: '数据库更新失败' });
        }
        res.json({ success: true, message: '更新成功' });
    });
});

/**
 * 接口 4: 获取最新用户信息 (核心同步接口)
 * 功能: 每次回到首页(onShow)时调用，确保积分、昵称、头像与数据库一致
 */
app.get('/api/user/info', (req, res) => {
    const { openid } = req.query;

    console.log('正在查询积分，OpenID是:', openid);

    if (!openid) return res.status(400).json({ error: '缺少 openid' });

    db.query('SELECT * FROM sys_user WHERE openid = ?', [openid], (err, users) => {
        if (err) return res.status(500).send(err);
        if (users.length === 0) {
            console.log('⚠️ 数据库里找不到这个人！');
            return res.status(404).json({ error: '用户不存在' });
        }

        console.log('✅ 查到了！数据库里的积分是:', users[0].points);
        res.json(users[0]);
    });
});

/**
 * 接口 5: 完成任务 (核心记账接口) 🔥🔥🔥
 * 功能: 1. 在日志表记一笔; 2. 给用户总积分加分
 * 前端调用: 必须调用这个接口来做任务，不要只改数据库！
 */
app.post('/api/task/do', (req, res) => {
    const { openid, taskName, points } = req.body;

    // 简单的参数校验
    if (!openid || !taskName || !points) {
        return res.status(400).json({ error: '参数不全' });
    }

    // 1. 找用户ID
    db.query('SELECT id FROM sys_user WHERE openid = ?', [openid], (err, users) => {
        if (err || users.length === 0) return res.status(404).json({ error: '用户不存在' });

        const userId = users[0].id;

        // 2. 插入流水记录
        const insertSql = `
            INSERT INTO user_task_log (user_id, task_name, points_earned, create_time, date_str) 
            VALUES (?, ?, ?, NOW(), CURDATE())
        `;

        db.query(insertSql, [userId, taskName, points], (err, result) => {
            if (err) {
                console.error('记账失败:', err);
                return res.status(500).json({ error: '任务记录失败' });
            }

            // 3. 🚨 更新用户钱包总额 🚨
            const updateSql = `UPDATE sys_user SET points = points + ? WHERE id = ?`;

            db.query(updateSql, [points, userId], (err, updateResult) => {
                if (err) {
                    console.error('加分失败:', err);
                    return res.status(500).json({ error: '积分更新失败' });
                }

                console.log(`用户 ${userId} 完成任务 [${taskName}]，积分 +${points}`);
                res.json({ success: true, message: '任务完成，积分已到账' });
            });
        });
    });
});

// ==========================================
// 3. 启动服务
// ==========================================
app.listen(3000, () => {
    console.log('---------------------------------------------------');
    console.log('🚀 后端服务器已启动：http://localhost:3000');
    console.log('✅ 已包含接口：登录、任务列表、更新信息、积分同步、做任务');
    console.log('---------------------------------------------------');
});