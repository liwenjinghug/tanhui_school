// server.js
const express = require('express');
const mysql = require('mysql2');
const cors = require('cors');
const bodyParser = require('body-parser');

const app = express();
app.use(cors());
app.use(bodyParser.json());

// 1. 配置数据库连接
const db = mysql.createConnection({
    host: 'localhost',
    user: 'root',          // 用户名
    password: '123456',    // 密码
    database: '低碳'        // 数据库名
});

// 保持连接活跃
db.connect(err => {
    if (err) {
        console.error('❌ 数据库连接失败:', err.message);
        console.log('请检查：1. Navicat里数据库名是不是叫"低碳"？ 2. 密码是不是123456？');
    } else {
        console.log('✅ 数据库连接成功！');
    }
});

// 2. 登录接口
app.post('/api/login', (req, res) => {
    const { openid, nickname, avatarUrl } = req.body;
    // 插入或更新用户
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

// 3. 获取今日任务接口
app.get('/api/home/tasks', (req, res) => {
    const { openid } = req.query;

    // 先找用户ID
    db.query('SELECT id FROM sys_user WHERE openid = ?', [openid], (err, users) => {
        if (err || users.length === 0) return res.json([]);

        const userId = users[0].id;

        // 再查今日记录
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

// 4. (新增) 更新用户信息接口 - 用于个人中心修改头像/昵称
app.post('/api/updateUser', (req, res) => {
    const { openid, field, value } = req.body;

    console.log(`收到更新请求: 用户[${openid}] 修改 [${field}] 为 [${value}]`);

    if (!openid || !field || !value) {
        return res.status(400).json({ error: '参数不完整' });
    }

    // 字段映射：前端传来的驼峰命名 -> 数据库的下划线命名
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

// 启动服务
app.listen(3000, () => {
    console.log('🚀 后端服务器已启动：http://localhost:3000');
});