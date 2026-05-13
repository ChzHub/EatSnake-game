const express = require('express');
const cors = require('cors');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = 3000;
const SCORES_FILE = path.join(__dirname, 'scores.json');

// 中间件
app.use(cors());
app.use(express.json());
app.use(express.static('public')); // 如果前端文件放在public文件夹

// 确保分数文件存在
if (!fs.existsSync(SCORES_FILE)) {
    fs.writeFileSync(SCORES_FILE, JSON.stringify([]));
}

// 获取高分榜
app.get('/api/scores', (req, res) => {
    try {
        const scoresData = fs.readFileSync(SCORES_FILE, 'utf8');
        const scores = JSON.parse(scoresData);
        
        // 按分数降序排序，只返回前10名
        const topScores = scores
            .sort((a, b) => b.score - a.score)
            .slice(0, 10);
            
        res.json(topScores);
    } catch (error) {
        console.error('读取分数失败:', error);
        res.status(500).json({ error: '无法读取分数' });
    }
});

// 提交新分数
app.post('/api/scores', (req, res) => {
    try {
        const { score, date } = req.body;
        
        if (typeof score !== 'number' || !date) {
            return res.status(400).json({ error: '无效的分数数据' });
        }
        
        const scoresData = fs.readFileSync(SCORES_FILE, 'utf8');
        const scores = JSON.parse(scoresData);
        
        // 添加新分数
        scores.push({ score, date });
        
        // 保存回文件
        fs.writeFileSync(SCORES_FILE, JSON.stringify(scores, null, 2));
        
        res.status(201).json({ message: '分数保存成功' });
    } catch (error) {
        console.error('保存分数失败:', error);
        res.status(500).json({ error: '无法保存分数' });
    }
});

// 启动服务器
app.listen(PORT, () => {
    console.log(`服务器运行在 http://localhost:${PORT}`);
});