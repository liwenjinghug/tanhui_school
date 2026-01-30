// pages/index/index.js
const defaultAvatarUrl = 'https://mmbiz.qpic.cn/mmbiz/icTdbqWNOwNRna42FI242Lcia07jQodd2FJGIYQfG0LAJGFxM4FbnQP6yfMxBgJ0F3YRqJCJ1aPAK2dQagdusBZg/0'

Page({
  data: {
    userInfo: {
      avatarUrl: defaultAvatarUrl,
      nickName: '加载中...',
      points: 0
    },
    topNavList: [
      { name: '个人中心', icon: '/images/icon-person.png', url: '/pages/user/index' },
      { name: '我的成就', icon: '/images/icon-medal.png', url: '/pages/achievement/index' },
      { name: '资讯中心', icon: '/images/icon-news.png', url: '/pages/news/index' },
      { name: '规则', icon: '/images/icon-rule.png', url: '/pages/rule/index' }
    ],
    todayBehaviors: [], // 真实数据库数据
    aqiValue: 58,
    aqiLevel: '良'
  },

  onShow() {
    this.checkLoginStatus();
  },

  checkLoginStatus() {
    const userProfile = wx.getStorageSync('userProfile');
    
    if (userProfile && userProfile.isLogin) {
      // 1. 更新页面用户信息
      this.setData({
        'userInfo.avatarUrl': userProfile.avatar_url || userProfile.avatarUrl || defaultAvatarUrl,
        'userInfo.nickName': userProfile.nickname || userProfile.nickName,
        'userInfo.points': userProfile.points || 0
      });

      // 2. 拿 OpenID 去请求今日任务
      if (userProfile.openid) {
        this.fetchTaskData(userProfile.openid);
      }
    } else {
      // 未登录，跳回登录页
      wx.reLaunch({ url: '/pages/login/login' });
    }
  },

  fetchTaskData(openid) {
    wx.request({
      url: 'http://localhost:3000/api/home/tasks',
      method: 'GET',
      data: { openid },
      success: (res) => {
        if (res.statusCode === 200) {
          console.log('首页数据:', res.data);
          this.setData({ todayBehaviors: res.data });
        }
      },
      fail: (err) => {
        console.error('获取任务失败:', err);
      }
    });
  },

  navigateToPage(e) { wx.showToast({ title: '开发中', icon: 'none' }) },
  onTapFeature(e) { wx.showToast({ title: '点击: ' + e.currentTarget.dataset.name, icon: 'none' }) }
})